import { useState } from 'react'
import { getCategories } from '../api/catalog.js'
import { useApi } from '../hooks/useApi.js'
import { CONDITIONS, SORT_OPTIONS } from '../hooks/useListingSearch.js'
import { todayISO } from '../utils/dates.js'
import DebouncedInput from './DebouncedInput.jsx'

function ListingFilters({ filters, problems, sort, hasFilters, onChange, onReset }) {
  const categories = useApi((signal) => getCategories({}, { signal }))
  // changing the key rebuilds the inputs, so text that wasn't sent yet is cleared too
  const [resetCount, setResetCount] = useState(0)

  function handleReset() {
    setResetCount((count) => count + 1)
    onReset()
  }

  return (
    <form className="filters" role="search" aria-label="Listings" onSubmit={(event) => event.preventDefault()}>
      <label className="filters-search">
        Search
        <DebouncedInput
          key={`search-${resetCount}`}
          type="search"
          placeholder="Camera, tent, calculator..."
          value={filters.search}
          onChange={(value) => onChange('search', value)}
        />
      </label>

      <label>
        Category
        <select value={filters.categoryId} onChange={(event) => onChange('categoryId', event.target.value)}>
          <option value="">{categories.error ? "Couldn't load categories" : 'All categories'}</option>
          {categories.data?.data.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Condition
        <select value={filters.condition} onChange={(event) => onChange('condition', event.target.value)}>
          <option value="">Any condition</option>
          {CONDITIONS.map((condition) => (
            <option key={condition} value={condition}>
              {condition}
            </option>
          ))}
        </select>
      </label>

      <fieldset aria-describedby={problems.price ? 'price-problem' : undefined}>
        <legend>Price per day (AZN)</legend>
        <DebouncedInput
          key={`min-${resetCount}`}
          type="number"
          min="0"
          step="0.01"
          placeholder="From"
          aria-label="Lowest price"
          value={filters.minPrice}
          onChange={(value) => onChange('minPrice', value)}
        />
        <DebouncedInput
          key={`max-${resetCount}`}
          type="number"
          min="0"
          step="0.01"
          placeholder="To"
          aria-label="Highest price"
          value={filters.maxPrice}
          onChange={(value) => onChange('maxPrice', value)}
        />
        {problems.price && <p id="price-problem" className="filters-problem" role="alert">{problems.price}</p>}
      </fieldset>

      <fieldset aria-describedby={problems.dates ? 'dates-problem' : undefined}>
        <legend>Available for these dates</legend>
        <input
          type="date"
          min={todayISO()}
          aria-label="Start date"
          value={filters.startDate}
          onChange={(event) => onChange('startDate', event.target.value)}
        />
        <input
          type="date"
          min={filters.startDate || todayISO()}
          aria-label="End date"
          value={filters.endDate}
          onChange={(event) => onChange('endDate', event.target.value)}
        />
        {problems.dates && <p id="dates-problem" className="filters-problem" role="status">{problems.dates}</p>}
      </fieldset>

      <label>
        Sort by
        <select value={sort} onChange={(event) => onChange('sort', event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="filters-check">
        <input
          type="checkbox"
          checked={filters.available === 'true'}
          onChange={(event) => onChange('available', event.target.checked ? 'true' : '')}
        />
        Available only
      </label>

      <button type="button" onClick={handleReset} disabled={!hasFilters}>
        Reset
      </button>
    </form>
  )
}

export default ListingFilters
