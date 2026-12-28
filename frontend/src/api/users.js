import { request } from './client.js'

export const getUsers = (query, options) => request('/users', { query, ...options })

export const getUser = (id, options) => request(`/users/${encodeURIComponent(id)}`, options)

// "me" = whoever is selected in the switcher, includes private fields
export const getMe = (userId, options) => request('/users/me', { userId, ...options })

export const updateMe = (userId, changes) =>
  request('/users/me', { method: 'PATCH', userId, body: changes })
