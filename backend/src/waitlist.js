import { Router } from 'express';
import { get, find, ref, id, fail, forbidden, conflict, invalid, required, fields, string, integer,
  dateMs, todayAt, query } from './domain.js';
import { checkAvailability } from './availability.js';

const isDate = value => Number.isFinite(dateMs(value));
const overlaps = (a, b) => a.startDate <= b.endDate && b.startDate <= a.endDate;
const inQueue = entry => ['waiting', 'available', 'requested'].includes(entry.status);

const periodFor = (db, listingId, { startDate, endDate }) => db.availability.find(row => row.listingId === listingId &&
  row.status === 'active' && row.startDate <= startDate && endDate <= row.endDate);

// Status is never saved. It follows from the entry, its linked request and today's date.
function baseStatus(db, entry, today) {
  if (entry.leftAt) return 'closed';
  const request = entry.transactionId && find(db.transactions, entry.transactionId);
  // a withdrawn request counts as no request, so the entry waits again in its old place
  if (request && request.status !== 'withdrawn') {
    if (['confirmed', 'in_progress', 'completed'].includes(request.status)) return 'fulfilled';
    if (request.status !== 'pending') return 'closed';
  }
  if (entry.startDate < today) return 'expired';
  return request?.status === 'pending' ? 'requested' : 'waiting';
}

// All entries of one listing with their status and place, oldest first.
export function listingQueue(db, scenario, listing, now, timezone) {
  const today = todayAt(now, timezone);
  // Units offered to people ahead are treated like bookings, but only inside this calculation.
  const offered = [];
  const queue = [];

  // new entries are always added at the end, so this is already the order people joined
  for (const entry of db.waitlistEntries.filter(row => row.listingId === listing.id)) {
    const view = { ...entry, listingTitle: listing.title, availabilityId: periodFor(db, listing.id, entry)?.id ?? null,
      status: baseStatus(db, entry, today), place: null };

    if (inQueue(view)) {
      view.place = 1 + queue.filter(other => inQueue(other) && overlaps(other, view)).length;
      const { startDate, endDate, quantity } = entry;
      const { available } = checkAvailability({ ...db, transactions: [...db.transactions, ...offered] },
        scenario, listing, { startDate, endDate, quantity }, now, timezone);
      if (available) {
        // someone who already sent a request keeps their offer until the provider answers
        offered.push({ listingId: listing.id, status: 'confirmed', quantity, requestDetails: { startDate, endDate } });
        if (view.status === 'waiting') view.status = 'available';
      }
    }
    queue.push(view);
  }
  return queue;
}

export function waitlistRoutes({ store, scenario, clock, timezone, identity }) {
  const router = Router();
  const handle = (method, path, operation, write = false) => router[method](path, async (req, res, next) => {
    try {
      const run = db => operation(req, db, clock());
      const result = write ? await store.change(run) : await run(store.read());
      res.status(method === 'post' ? 201 : 200).json({ data: result });
    } catch (error) { next(error); }
  });
  const queueOf = (db, listingId, now) => listingQueue(db, scenario, get(db.listings, listingId), now, timezone);
  const viewOf = (db, entry, now) => find(queueOf(db, entry.listingId, now), entry.id);
  const ownEntry = (req, db) => {
    const user = identity(req, db);
    const entry = get(db.waitlistEntries, req.params.id);
    if (entry.consumerId !== user.id) forbidden();
    return entry;
  };

  handle('get', '/waitlist', (req, db, now) => {
    const user = identity(req, db);
    const listingIds = new Set(db.waitlistEntries.filter(row => row.consumerId === user.id).map(row => row.listingId));
    return [...listingIds].flatMap(listingId => queueOf(db, listingId, now))
      .filter(entry => entry.consumerId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  handle('get', '/listings/:id/waitlist', (req, db, now) => {
    const user = identity(req, db, true);
    const listing = get(db.listings, req.params.id);
    const dates = query(req.query, { startDate: isDate, endDate: isDate });
    if (Boolean(dates.startDate) !== Boolean(dates.endDate) || dates.startDate > dates.endDate) {
      fail(400, 'BAD_REQUEST', 'Invalid date range.');
    }
    const entries = queueOf(db, listing.id, now).filter(entry => inQueue(entry) && (!dates.startDate || overlaps(entry, dates)));
    const peopleWaiting = new Set(entries.map(entry => entry.consumerId)).size;
    if (user?.id !== listing.providerId) return { peopleWaiting };
    return { peopleWaiting, entries: entries.map(entry => ({ ...entry, consumerName: find(db.users, entry.consumerId).name })) };
  });

  handle('post', '/listings/:id/waitlist', (req, db, now) => {
    const user = identity(req, db);
    const listing = get(db.listings, req.params.id);
    if (!user.roles.includes('consumer')) forbidden();
    if (user.id === listing.providerId) fail(403, 'FORBIDDEN', 'You cannot join the waiting list for your own listing.');

    const { startDate, endDate, quantity } = fields(req.body, ['startDate', 'endDate', 'quantity']);
    required(isDate(startDate), 'startDate');
    required(isDate(endDate) && endDate >= startDate, 'endDate');
    required(integer(quantity, 1), 'quantity');
    if (startDate < todayAt(now, timezone)) invalid('startDate', 'The start date is in the past.');

    const already = queueOf(db, listing.id, now)
      .some(entry => entry.consumerId === user.id && inQueue(entry) && overlaps(entry, { startDate, endDate }));
    if (already) conflict('ALREADY_WAITING', 'You are already waiting for this item on these dates.');

    const check = checkAvailability(db, scenario, listing, { startDate, endDate, quantity }, now, timezone);
    if (check.available) conflict('ITEM_AVAILABLE', 'This item is available on these dates. Send a normal request instead.');
    if (check.reason === 'MAX_RENTAL_DAYS') {
      invalid('endDate', 'This item can be rented for at most ' + listing.attributes.maxRentalDays + ' days.');
    }
    if (check.reason === 'LISTING_INACTIVE') conflict('LISTING_INACTIVE', 'This listing is not active.');
    if (check.reason !== 'INSUFFICIENT_CAPACITY') conflict(check.reason, 'The provider does not offer this item on these dates.');
    const { capacity } = periodFor(db, listing.id, { startDate, endDate });
    if (quantity > capacity) invalid('quantity', 'The provider offers at most ' + capacity + ' for these dates.');

    const entry = { id: id('wtl'), listingId: listing.id, consumerId: user.id, startDate, endDate, quantity,
      transactionId: null, leftAt: null, createdAt: now.toISOString() };
    db.waitlistEntries.push(entry);
    return viewOf(db, entry, now);
  }, true);

  handle('patch', '/waitlist/:id', (req, db, now) => {
    const entry = ownEntry(req, db);
    const { transactionId } = fields(req.body, ['transactionId']);
    required(string(transactionId), 'transactionId');
    // sending the same link twice is harmless, e.g. when the first answer got lost
    if (entry.transactionId === transactionId) return viewOf(db, entry, now);
    if (!['waiting', 'available'].includes(viewOf(db, entry, now).status)) {
      conflict('WAITLIST_ENTRY_CLOSED', 'This entry is no longer waiting.');
    }
    const request = ref(db.transactions, transactionId, 'transactionId');
    if (request.consumerId !== entry.consumerId || request.listingId !== entry.listingId || request.quantity !== entry.quantity ||
        request.requestDetails.startDate !== entry.startDate || request.requestDetails.endDate !== entry.endDate) {
      invalid('transactionId', 'The request does not match this waiting list entry.');
    }
    if (!['pending', 'confirmed'].includes(request.status)) invalid('transactionId', 'This request is already closed.');
    if (db.waitlistEntries.some(row => row.transactionId === transactionId)) {
      invalid('transactionId', 'This request is linked to another entry.');
    }
    entry.transactionId = transactionId;
    return viewOf(db, entry, now);
  }, true);

  // The entry stays in the data as closed. A request that was already sent is not withdrawn.
  handle('delete', '/waitlist/:id', (req, db, now) => {
    const entry = ownEntry(req, db);
    if (!inQueue(viewOf(db, entry, now))) conflict('WAITLIST_ENTRY_CLOSED', 'This entry is no longer waiting.');
    entry.leftAt = now.toISOString();
    return viewOf(db, entry, now);
  }, true);

  return router;
}
