export const API_URL = (import.meta.env?.VITE_API_URL ?? 'http://127.0.0.1:3001/api').replace(/\/$/, '')

// images come back as "/images/..." so they need the server root, not /api
export const SERVER_URL = API_URL.replace(/\/api$/, '')

// status 0 = we couldn't reach the server at all
export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function buildQuery(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    // skip empty filters so we don't send things like ?search=
    if (value === undefined || value === null || value === '') continue
    search.append(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

export function assetUrl(path) {
  if (!path) return null
  return /^https?:\/\//.test(path) ? path : `${SERVER_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

export async function request(path, { method = 'GET', query, body, userId, signal } = {}) {
  const headers = {}
  if (userId) headers['X-User-Id'] = userId
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${API_URL}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error // we cancelled it ourselves, not a real error
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Is the backend running?')
  }

  if (response.status === 204) return null

  let payload = null
  try {
    payload = await response.json()
  } catch {
    // not JSON, the check below still handles it
  }

  if (!response.ok) {
    const problem = payload?.error ?? {}
    throw new ApiError(
      response.status,
      problem.code ?? 'HTTP_ERROR',
      problem.message ?? `Request failed with status ${response.status}.`,
      problem.details ?? null,
    )
  }

  return payload
}

export function errorMessage(error) {
  if (!error) return ''
  return error.message ?? 'Something went wrong.'
}

// backend sends field errors like { name: "Invalid value." }, forms show them under each input
export function fieldErrors(error) {
  if (!(error instanceof ApiError) || !error.details || typeof error.details !== 'object') return {}
  return { ...error.details }
}
