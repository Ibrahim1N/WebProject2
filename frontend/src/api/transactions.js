import { request } from './client.js'

// role: consumer (my rentals), provider (requests for my items) or all
export const getTransactions = (userId, query, options) =>
  request('/transactions', { userId, query, ...options })

export const getTransaction = (userId, id, options) =>
  request(`/transactions/${encodeURIComponent(id)}`, { userId, ...options })

export const createTransaction = (userId, data) =>
  request('/transactions', { method: 'POST', userId, body: data })

export const changeTransactionStatus = (userId, id, status, reason = null) =>
  request(`/transactions/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    userId,
    body: { status, reason },
  })
