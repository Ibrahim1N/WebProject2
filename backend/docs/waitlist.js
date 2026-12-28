import { openapi } from './openapi.js';

// Our extension, kept apart from the supplied contract. /api-docs shows both, /openapi.json only the supplied one.
const text = { type: 'string' };
const count = { type: 'integer', minimum: 1 };
const date = { type: 'string', format: 'date' };
const nullable = value => ({ ...value, nullable: true });
const object = (properties, required) => ({ type: 'object', properties, ...(required ? { required } : {}) });
const ref = name => ({ $ref: '#/components/schemas/' + name });

const entry = {
  id: 'wtl-001', listingId: 'lst-001', consumerId: 'usr-021', startDate: '2026-12-20', endDate: '2026-12-22', quantity: 1,
  transactionId: null, leftAt: null, createdAt: '2026-12-14T06:00:00Z', listingTitle: 'DSLR camera',
  availabilityId: 'avl-001', status: 'waiting', place: 2,
};
const schemas = {
  WaitlistEntry: object({
    id: text, listingId: text, consumerId: text, startDate: date, endDate: date, quantity: count,
    transactionId: nullable(text), leftAt: nullable({ type: 'string', format: 'date-time' }),
    createdAt: { type: 'string', format: 'date-time' }, listingTitle: text,
    availabilityId: { ...nullable(text), description: 'The period to use when sending the rental request.' },
    status: { ...text, enum: ['waiting', 'available', 'requested', 'fulfilled', 'closed', 'expired'] },
    place: { ...nullable(count), description: 'Counts people ahead with overlapping dates. Null once the entry is finished.' },
  }),
  WaitlistQueue: object({
    peopleWaiting: { type: 'integer', minimum: 0 },
    entries: { type: 'array', description: "Only for the listing's provider.",
      items: { allOf: [ref('WaitlistEntry'), object({ consumerName: text })] } },
  }, ['peopleWaiting']),
};

const codes = {
  400: 'BAD_REQUEST', 401: 'USER_REQUIRED, USER_NOT_FOUND', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 422: 'VALIDATION_ERROR',
};
function operation(summary, { description, schema = ref('WaitlistEntry'), example = entry, success = 200, errors, conflicts, body, sample,
  parameters = [], security = [{ SimulatedUser: [] }] }) {
  const responses = { [success]: { description: 'Success',
    content: { 'application/json': { schema: object({ data: schema }), example: { data: example } } } } };
  for (const status of errors) responses[status] = { description: codes[status], content: { 'application/json': { schema: ref('Error') } } };
  if (conflicts) responses[409] = { description: conflicts, content: { 'application/json': { schema: ref('Error') } } };
  return { summary, description, tags: ['waitlist'], parameters, responses, security,
    ...(body ? { requestBody: { required: true, content: { 'application/json': { schema: body, example: sample } } } } : {}) };
}
const idParameter = { name: 'id', in: 'path', required: true, schema: text };
const dateParameter = name => ({ name, in: 'query', required: false, schema: date });

const paths = {
  '/waitlist': {
    get: operation('Read your own waiting list', { errors: [401],
      schema: { type: 'array', items: ref('WaitlistEntry') }, example: [entry],
      description: 'Newest first, not paginated. Status and place are worked out on every read. "available" means enough units are free and it is your turn, but nothing is reserved.' }),
  },
  '/waitlist/{id}': {
    patch: operation('Link the rental request sent from an entry', { errors: [401, 403, 404, 422], parameters: [idParameter],
      body: object({ transactionId: text }, ['transactionId']), sample: { transactionId: 'txn-001' },
      example: { ...entry, transactionId: 'txn-001', status: 'requested' }, conflicts: 'WAITLIST_ENTRY_CLOSED',
      description: 'The request must be your own, pending or confirmed, with the same listing, dates and quantity. Linking the same request again is allowed.' }),
    delete: operation('Leave the waiting list', { errors: [401, 403, 404], parameters: [idParameter], conflicts: 'WAITLIST_ENTRY_CLOSED',
      example: { ...entry, leftAt: '2026-12-15T06:00:00Z', status: 'closed', place: null },
      description: 'The entry is kept as closed. A rental request that was already sent is not withdrawn.' }),
  },
  '/listings/{id}/waitlist': {
    get: operation('See how many people are waiting', { errors: [400, 401, 404], schema: ref('WaitlistQueue'), example: { peopleWaiting: 2 },
      parameters: [idParameter, dateParameter('startDate'), dateParameter('endDate')], security: [{}, { SimulatedUser: [] }],
      description: "Dates are optional, but come in pairs, and count only people whose dates overlap. The listing's provider also gets the entries." }),
    post: operation('Join the waiting list', { errors: [401, 403, 404, 422], success: 201, parameters: [idParameter],
      body: object({ startDate: date, endDate: date, quantity: count }, ['startDate', 'endDate', 'quantity']),
      sample: { startDate: entry.startDate, endDate: entry.endDate, quantity: 1 },
      conflicts: 'ITEM_AVAILABLE, ALREADY_WAITING, LISTING_INACTIVE, AVAILABILITY_INACTIVE',
      description: 'Only for consumers, and only when there are too few free units for the dates.' }),
  },
};

export const extendedOpenapi = { ...openapi, paths: { ...openapi.paths, ...paths },
  components: { ...openapi.components, schemas: { ...openapi.components.schemas, ...schemas } } };
