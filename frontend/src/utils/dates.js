// the backend works in Baku time, so "today" has to be Baku's today, not the browser's
export const TIMEZONE = 'Asia/Baku'
const DAY_MS = 24 * 60 * 60 * 1000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function isValidDate(value) {
  const match = ISO_DATE.exec(value ?? '')
  if (!match) return false
  const [, y, m, d] = match.map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  // catches things like 2026-02-30, which Date would quietly roll over to March
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

// using UTC so daylight saving can't make a day 23 or 25 hours long
function toUtcMs(value) {
  const [y, m, d] = value.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function todayISO(now = new Date()) {
  // en-CA happens to format as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function addDays(value, days) {
  return new Date(toUtcMs(value) + days * DAY_MS).toISOString().slice(0, 10)
}

// both start and end day count, so same-day = 1 day (end - start + 1)
export function rentalDays(startDate, endDate) {
  if (!isValidDate(startDate) || !isValidDate(endDate)) return null
  const days = (toUtcMs(endDate) - toUtcMs(startDate)) / DAY_MS + 1
  return days >= 1 ? days : null
}

export function compareDates(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

export function formatDate(value) {
  if (!isValidDate(value)) return value ?? '—'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(toUtcMs(value)))
}

export function formatDateTime(value) {
  if (!value) return '—' // new Date(null) would give 1 Jan 1970
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value ?? '—'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
