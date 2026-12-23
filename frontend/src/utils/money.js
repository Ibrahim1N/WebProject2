// the API keeps all money in qəpik (100 qəpik = 1 AZN), we only convert for display and forms
export const MONEY_SCALE = 100
export const CURRENCY = 'AZN'

// 1050 -> "10.50 AZN", 0 -> "Free" (use freeLabel: false if you want "0.00 AZN")
export function formatMoney(qepik, { freeLabel = true } = {}) {
  if (qepik === null || qepik === undefined || Number.isNaN(Number(qepik))) return '—'
  if (freeLabel && Number(qepik) === 0) return 'Free'
  return `${(Number(qepik) / MONEY_SCALE).toFixed(2)} ${CURRENCY}`
}

// what the user types in AZN -> qəpik for the API
export function toQepik(azn) {
  // Number('   ') is 0, so without the trim a blank price would count as free
  if (azn === null || azn === undefined || String(azn).trim() === '') return null
  const value = Number(azn)
  if (!Number.isFinite(value) || value < 0) return null
  return Math.round(value * MONEY_SCALE) // round so 0.1 doesn't turn into 10.000000002
}

export function toAznInput(qepik) {
  if (qepik === null || qepik === undefined) return ''
  return (Number(qepik) / MONEY_SCALE).toFixed(2)
}

// e.g. 10 AZN/day x 3 days x 2 units = 60 AZN
export function rentalTotal(dailyPrice, days, quantity) {
  if (![dailyPrice, days, quantity].every(Number.isFinite)) return null
  return dailyPrice * days * quantity
}
