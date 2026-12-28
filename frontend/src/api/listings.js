import { request } from './client.js'

const listingPath = (id) => `/listings/${encodeURIComponent(id)}`

// filters: search, categoryId, minPrice, maxPrice, available, condition, maxRentalDays,
// startDate + endDate (backend wants both or neither), sort, order, page, limit
export const getListings = (query, options) => request('/listings', { query, ...options })

export const getListing = (id, options) => request(listingPath(id), options)

export const createListing = (userId, data) =>
  request('/listings', { method: 'POST', userId, body: data })

// also how we activate / deactivate: { status: 'inactive' }
export const updateListing = (userId, id, changes) =>
  request(listingPath(id), { method: 'PATCH', userId, body: changes })

// DELETE archives it for good, there's no undo
export const archiveListing = (userId, id) =>
  request(listingPath(id), { method: 'DELETE', userId })

export const getAvailability = (listingId, options) =>
  request(`${listingPath(listingId)}/availability`, options)

export const createAvailability = (userId, listingId, data) =>
  request(`${listingPath(listingId)}/availability`, { method: 'POST', userId, body: data })

export const updateAvailability = (userId, availabilityId, changes) =>
  request(`/availability/${encodeURIComponent(availabilityId)}`, { method: 'PATCH', userId, body: changes })

export const deleteAvailability = (userId, availabilityId) =>
  request(`/availability/${encodeURIComponent(availabilityId)}`, { method: 'DELETE', userId })

export const checkAvailability = (listingId, { quantity, startDate, endDate }, options) =>
  request(`${listingPath(listingId)}/availability/check`, {
    query: { quantity, startDate, endDate },
    ...options,
  })
