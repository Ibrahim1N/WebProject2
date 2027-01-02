import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { persist } from '../src/storage/jsonStore.js';
import { fixture } from '../support/fixture.js';

// Users in the fixture: a, b and c can lend and borrow, d can only borrow. Today is 14 December 2026.
const dates = (from, to = from) => ({ startDate: '2026-12-' + from, endDate: '2026-12-' + to });

async function setup(t, options) {
  const f = await fixture(t, 'campus-share', options);
  const listing = await f.listing('a');
  const period = await f.period(listing);
  const path = '/listings/' + listing.id + '/waitlist';
  const send = (user, when, quantity = 1) => f.booking(listing, period, user, { requestDetails: when, quantity });
  const book = async (user, when, quantity) => {
    const row = await f.record(send(user, when, quantity), 201);
    return f.record(f.transition(row, 'confirmed'));
  };
  const tryJoin = (user, when, quantity = 1) => f.send('post', path, user, { ...when, quantity });
  const join = (user, when, quantity) => f.record(tryJoin(user, when, quantity), 201);
  const mine = user => f.record(f.send('get', '/waitlist', user));
  const statuses = async (...users) => Promise.all(users.map(async user => (await mine(user))[0].status));
  const link = (user, entry, row) => f.send('patch', '/waitlist/' + entry.id, user, { transactionId: row.id });
  return { ...f, listing, period, path, sendRequest: send, book, tryJoin, join, mine, statuses, link };
}
const code = response => response.body.error.code;
const field = response => Object.keys(response.body.error.details)[0];

test('the example from the proposal: only Murad gets the offer', async t => {
  const f = await setup(t);
  await f.book('d', dates(20, 22), 2);
  const cancelled = await f.book('d', dates(20, 22), 1);
  const aylin = await f.join('b', dates(20, 22), 2);
  const murad = await f.join('c', dates(20, 21));
  const leyla = await f.join('d', dates(21, 22));
  assert.deepEqual([aylin, murad, leyla].map(row => [row.status, row.place]), [['waiting', 1], ['waiting', 2], ['waiting', 3]]);

  await f.transition(cancelled, 'cancelled', 'd').expect(200);
  assert.deepEqual(await f.statuses('b', 'c', 'd'), ['waiting', 'available', 'waiting']);
});

test('joining is refused when it makes no sense', async t => {
  const f = await setup(t);
  const available = await f.tryJoin('b', dates(20, 22)).expect(409);
  assert.equal(code(available), 'ITEM_AVAILABLE');
  await f.book('c', dates(20, 22), 3);

  await f.tryJoin(undefined, dates(20)).expect(401);
  await f.tryJoin('a', dates(20)).expect(403);
  assert.equal(field(await f.tryJoin('b', dates(20), 4).expect(422)), 'quantity');
  assert.equal(field(await f.tryJoin('b', dates(20), 0).expect(422)), 'quantity');
  assert.equal(field(await f.tryJoin('b', dates(20), '1').expect(422)), 'quantity');
  assert.equal(field(await f.tryJoin('b', dates(22, 20)).expect(422)), 'endDate');
  assert.equal(field(await f.tryJoin('b', dates(13, 20)).expect(422)), 'startDate');
  assert.equal(field(await f.tryJoin('b', dates(32)).expect(422)), 'startDate');
  assert.equal(field(await f.tryJoin('b', dates(15, 25)).expect(422)), 'endDate'); // 11 days, 10 allowed
  assert.equal(code(await f.tryJoin('b', dates(27, 30)).expect(409)), 'AVAILABILITY_INACTIVE');
  await f.send('post', f.path, 'b', { ...dates(20), quantity: 1, place: 1 }).expect(422);
  await f.send('post', '/listings/missing/waitlist', 'b', { ...dates(20), quantity: 1 }).expect(404);

  await f.send('patch', '/listings/' + f.listing.id, 'a', { status: 'inactive' }).expect(200);
  assert.equal(code(await f.tryJoin('b', dates(20)).expect(409)), 'LISTING_INACTIVE');
  assert.deepEqual(await f.mine('b'), []);
});

test('nobody waits twice for overlapping dates, even with two requests at once', async t => {
  const f = await setup(t);
  await f.book('c', dates(20, 25), 3);
  const both = await Promise.all([f.tryJoin('b', dates(20, 22)), f.tryJoin('b', dates(22, 24))]);
  assert.deepEqual(both.map(row => row.status).sort(), [201, 409]);
  assert.equal(code(both.find(row => row.status === 409)), 'ALREADY_WAITING');
  await f.join('b', dates(25));
  assert.equal((await f.mine('b')).length, 2);
});

test('place counts only people ahead with overlapping dates', async t => {
  const f = await setup(t);
  await f.book('c', dates(16, 25), 3);
  await f.join('b', dates(16, 17));
  assert.equal((await f.join('d', dates(20, 22))).place, 1);
  const third = await f.join('c', dates(17, 20));
  assert.equal(third.place, 3);
  const count = async query => (await f.record(f.send('get', f.path + query))).peopleWaiting;
  assert.equal(await count(''), 3);
  assert.equal(await count('?startDate=2026-12-21&endDate=2026-12-22'), 1);
  await f.send('get', f.path + '?startDate=2026-12-21').expect(400);
});

test('a request keeps the offer until the provider answers, and confirming fulfils it', async t => {
  const f = await setup(t);
  await f.book('d', dates(20, 22), 2);
  const blocker = await f.book('d', dates(20, 22), 1);
  const first = await f.join('b', dates(20, 22));
  await f.join('c', dates(20, 22));
  await f.transition(blocker, 'cancelled', 'd').expect(200);
  assert.deepEqual(await f.statuses('b', 'c'), ['available', 'waiting']);

  const [entry] = await f.mine('b');
  assert.equal(entry.availabilityId, f.period.id);
  assert.equal(entry.listingTitle, f.listing.title);
  const row = await f.record(f.sendRequest('b', dates(20, 22)), 201);
  assert.equal((await f.record(f.link('b', first, row))).status, 'requested');
  assert.equal((await f.record(f.link('b', first, row))).status, 'requested'); // a retry is fine
  assert.deepEqual(await f.statuses('b', 'c'), ['requested', 'waiting']);

  await f.transition(row, 'confirmed').expect(200);
  assert.deepEqual(await f.statuses('b', 'c'), ['fulfilled', 'waiting']);
  await f.send('delete', '/waitlist/' + first.id, 'b').expect(409);

  // cancelling after confirmation closes the entry, and the next person is offered the unit
  await f.transition(row, 'cancelled', 'b').expect(200);
  assert.deepEqual(await f.statuses('b', 'c'), ['closed', 'available']);
});

test('withdrawing gives the old place back, rejection closes the entry', async t => {
  const f = await setup(t);
  const blocker = await f.book('d', dates(20), 3);
  const entry = await f.join('b', dates(20), 3);
  await f.join('c', dates(20), 3);
  await f.transition(blocker, 'cancelled', 'd').expect(200);

  const withdrawn = await f.record(f.sendRequest('b', dates(20), 3), 201);
  await f.link('b', entry, withdrawn).expect(200);
  await f.transition(withdrawn, 'withdrawn', 'b').expect(200);
  const [again] = await f.mine('b');
  assert.deepEqual([again.status, again.place], ['available', 1]);

  const rejected = await f.record(f.sendRequest('b', dates(20), 3), 201);
  await f.link('b', entry, rejected).expect(200);
  await f.transition(rejected, 'rejected').expect(200);
  assert.deepEqual(await f.statuses('b', 'c'), ['closed', 'available']);
});

test('an offer reserves nothing, so someone faster can take the unit', async t => {
  const f = await setup(t);
  const blocker = await f.book('d', dates(20), 3);
  await f.join('b', dates(20));
  await f.transition(blocker, 'cancelled', 'd').expect(200);
  assert.deepEqual(await f.statuses('b'), ['available']);
  await f.book('c', dates(20), 3);
  const [entry] = await f.mine('b');
  assert.deepEqual([entry.status, entry.place], ['waiting', 1]);
});

test('an overdue item that comes back is offered', async t => {
  const f = await setup(t);
  const late = await f.book('d', dates(14), 3);
  await f.transition(late, 'in_progress').expect(200);
  f.setNow('2026-12-16T06:00:00Z');
  await f.join('b', dates(18));
  assert.deepEqual(await f.statuses('b'), ['waiting']);
  await f.transition(late, 'completed').expect(200);
  assert.deepEqual(await f.statuses('b'), ['available']);
});

test('entries expire after the start date in Baku, also with an unanswered request', async t => {
  const f = await setup(t);
  const blocker = await f.book('d', dates(20), 3);
  const entry = await f.join('b', dates(20));
  await f.join('c', dates(20));
  await f.transition(blocker, 'cancelled', 'd').expect(200);
  await f.link('b', entry, await f.record(f.sendRequest('b', dates(20)), 201)).expect(200);
  f.setNow('2026-12-20T19:59:00Z');
  assert.deepEqual(await f.statuses('b', 'c'), ['requested', 'available']);
  f.setNow('2026-12-20T20:01:00Z'); // midnight in Baku
  assert.deepEqual(await f.statuses('b', 'c'), ['expired', 'expired']);
  assert.equal((await f.record(f.send('get', f.path))).peopleWaiting, 0);
});

test('only a matching request of your own can be linked', async t => {
  const f = await setup(t);
  await f.book('d', dates(20), 2);
  const blocker = await f.book('d', dates(20), 1);
  const entry = await f.join('b', dates(20));
  const second = await f.join('c', dates(20));
  await f.transition(blocker, 'cancelled', 'd').expect(200);
  const other = await f.record(f.sendRequest('b', dates(21)), 201);
  const wrongQuantity = await f.record(f.sendRequest('b', dates(21), 2), 201);
  const someoneElse = await f.record(f.sendRequest('c', dates(20)), 201);
  for (const row of [other, wrongQuantity, someoneElse, { id: 'missing' }]) await f.link('b', entry, row).expect(422);
  await f.link('b', second, someoneElse).expect(403);
  const old = await f.record(f.sendRequest('b', dates(20)), 201);
  await f.transition(old, 'withdrawn', 'b').expect(200);
  await f.link('b', entry, old).expect(422);
  assert.deepEqual(await f.statuses('b'), ['available']);
});

test('leaving frees the place, and entries are private', async t => {
  const f = await setup(t);
  await f.book('c', dates(20), 3);
  const entry = await f.join('b', dates(20));
  await f.join('d', dates(20));
  await f.send('get', '/waitlist').expect(401);
  await f.send('delete', '/waitlist/' + entry.id, 'd').expect(403);

  assert.deepEqual(await f.record(f.send('get', f.path)), { peopleWaiting: 2 });
  assert.deepEqual(await f.record(f.send('get', f.path, 'c')), { peopleWaiting: 2 });
  const queue = await f.record(f.send('get', f.path, 'a'));
  assert.deepEqual(queue.entries.map(row => row.consumerName), ['B', 'D']);

  assert.equal((await f.record(f.send('delete', '/waitlist/' + entry.id, 'b'))).status, 'closed');
  await f.send('delete', '/waitlist/' + entry.id, 'b').expect(409);
  assert.equal((await f.mine('d'))[0].place, 1);
  assert.equal((await f.join('b', dates(20))).place, 2);
});

test('the queue survives a restart, and older data files still work', async t => {
  const f = await setup(t);
  await f.book('c', dates(20), 3);
  await f.join('b', dates(20));
  await f.join('d', dates(20));
  const restart = () => createApp({ settings: f.settings, clock: f.clock });
  const places = async app => Promise.all(['b', 'd'].map(async user =>
    (await request(app).get('/api/waitlist').set('X-User-Id', user).expect(200)).body.data.map(row => row.place)));
  assert.deepEqual(await places((await restart()).app), [[1], [2]]);

  const file = join(f.settings.dataDir, 'campus-share.json');
  const { waitlistEntries, ...older } = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(waitlistEntries.length, 2);
  await persist(file, older);
  assert.deepEqual(await places((await restart()).app), [[], []]);
});

test('the other scenarios have no waiting list', async t => {
  const f = await fixture(t, 'skill-swap');
  await f.send('get', '/waitlist', 'a').expect(404);
  assert.equal(f.store.read().waitlistEntries, undefined);
});

test('Swagger shows the waiting list next to the supplied endpoints', async t => {
  const f = await fixture(t);
  const page = await request(f.app).get('/api-docs/swagger-ui-init.js').expect(200);
  for (const path of ['/waitlist', '/waitlist/{id}', '/listings/{id}/waitlist', '/transactions']) {
    assert.ok(page.text.includes('"' + path + '"'), path);
  }
});
