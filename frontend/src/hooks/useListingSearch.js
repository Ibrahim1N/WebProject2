import { useSearchParams } from 'react-router-dom'
import { getListings } from '../api/listings.js'
import { todayISO, isValidDate } from '../utils/dates.js'
import { toQepik } from '../utils/money.js'
import { useApi } from './useApi.js'

export const PAGE_SIZE = 12
export const CONDITIONS = ['new', 'excellent', 'good', 'fair', 'poor']

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first', sort: 'createdAt', order: 'desc' },
  { value: 'price-asc', label: 'Price: low to high', sort: 'price', order: 'asc' },
  { value: 'price-desc', label: 'Price: high to low', sort: 'price', order: 'desc' },
  { value: 'title', label: 'Title: A to Z', sort: 'title', order: 'asc' },
]

const FILTER_NAMES = ['search', 'categoryId', 'condition', 'minPrice', 'maxPrice', 'startDate', 'endDate', 'available']

// people can type anything into the address bar, so odd values fall back to the defaults
function readFilters(params) {
  const filters = Object.fromEntries(FILTER_NAMES.map((name) => [name, params.get(name) ?? '']))
  if (!CONDITIONS.includes(filters.condition)) filters.condition = ''
  if (filters.available !== 'true') filters.available = ''
  return filters
}

function checkFilters({ minPrice, maxPrice, startDate, endDate }) {
  const problems = {}

  const min = toQepik(minPrice)
  const max = toQepik(maxPrice)
  if ((minPrice && min === null) || (maxPrice && max === null)) {
    problems.price = 'Enter a price of 0 or more.'
  } else if (min !== null && max !== null && min > max) {
    problems.price = 'The lowest price is above the highest.'
  }

  if (startDate || endDate) {
    if (!startDate || !endDate) problems.dates = 'Choose both dates.'
    else if (!isValidDate(startDate) || !isValidDate(endDate)) problems.dates = 'Enter valid dates.'
    else if (startDate < todayISO()) problems.dates = 'The start date is in the past.'
    else if (endDate < startDate) problems.dates = 'The end date is before the start date.'
  }

  return problems
}

// The filters live in the URL, so refresh, back and shared links all keep them.
export function useListingSearch() {
  const [params, setParams] = useSearchParams()

  const filters = readFilters(params)
  const problems = checkFilters(filters)
  const sorting = SORT_OPTIONS.find((option) => option.value === params.get('sort')) ?? SORT_OPTIONS[0]
  const page = /^[1-9]\d{0,5}$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1

  const query = {
    search: filters.search.trim(),
    categoryId: filters.categoryId,
    condition: filters.condition,
    available: filters.available,
    // a filter with a problem is left out until it's fixed, the others still work
    ...(problems.price ? {} : { minPrice: toQepik(filters.minPrice), maxPrice: toQepik(filters.maxPrice) }),
    ...(problems.dates ? {} : { startDate: filters.startDate, endDate: filters.endDate }),
    sort: sorting.sort,
    order: sorting.order,
    page,
    limit: PAGE_SIZE,
  }

  const { data, loading, error, reload } = useApi((signal) => getListings(query, { signal }), [query])

  // read the address itself, not `params`: two filters can change before React renders again,
  // and the second one would undo the first
  const currentParams = () => new URLSearchParams(window.location.search)

  function setFilter(name, value) {
    const next = currentParams()
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page') // page 5 of the old results means nothing for the new ones
    setParams(next, { replace: true }) // otherwise "back" would step through every filter change
  }

  function setPage(number) {
    const next = currentParams()
    if (number > 1) next.set('page', number)
    else next.delete('page')
    setParams(next)
  }

  return {
    filters,
    problems,
    sort: sorting.value,
    page,
    listings: data?.data ?? [],
    pagination: data?.pagination ?? null,
    loading,
    error,
    reload,
    setFilter,
    setPage,
    resetFilters: () => setParams({}, { replace: true }),
    hasFilters: Object.values(filters).some(Boolean) || sorting !== SORT_OPTIONS[0],
  }
}
