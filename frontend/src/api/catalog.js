import { request } from './client.js'

export const getMeta = (options) => request('/meta', options)

export const getCategories = (query, options) => request('/categories', { query, ...options })

export const getCategory = (id, options) => request(`/categories/${encodeURIComponent(id)}`, options)
