import { request } from './client.js'

export const getReviews = (query, options) => request('/reviews', { query, ...options })

export const getReview = (id, options) => request(`/reviews/${encodeURIComponent(id)}`, options)

// only the consumer, and only once per completed rental
export const createReview = (userId, data) =>
  request('/reviews', { method: 'POST', userId, body: data })

export const updateReview = (userId, id, changes) =>
  request(`/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', userId, body: changes })
