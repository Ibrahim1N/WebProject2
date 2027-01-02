import { errorMessage } from '../api/client.js'
import ListingFilters from '../components/ListingFilters.jsx'
import ListingGrid from '../components/ListingGrid.jsx'
import Pagination from '../components/Pagination.jsx'
import { useListingSearch } from '../hooks/useListingSearch.js'
import '../styles/discovery.css'

function DiscoverPage() {
  const { filters, problems, sort, page, listings, pagination, loading, error, reload, setFilter, setPage, resetFilters, hasFilters } =
    useListingSearch()

  const total = pagination?.totalItems ?? 0
  const pageTooHigh = total > 0 && page > pagination.totalPages

  return (
    <section>
      <h1>Discover</h1>
      <ListingFilters
        filters={filters}
        problems={problems}
        sort={sort}
        hasFilters={hasFilters}
        onChange={setFilter}
        onReset={resetFilters}
      />

      <p role="status">
        {loading ? 'Loading items...' : !error && total > 0 && `${total} ${total === 1 ? 'item' : 'items'} found`}
      </p>

      {error && (
        <div role="alert">
          <p>{errorMessage(error)}</p>
          <button type="button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && total === 0 && <p>No items match. Try fewer filters or different dates.</p>}

      {!loading && pageTooHigh && (
        <p>
          This page doesn&apos;t exist.{' '}
          <button type="button" onClick={() => setPage(1)}>
            Go to page 1
          </button>
        </p>
      )}

      {/* the old results stay visible, just faded, while the next ones load */}
      <div className={loading ? 'results-loading' : undefined} aria-busy={loading}>
        <ListingGrid items={listings} />
        {!pageTooHigh && <Pagination pagination={pagination} onPageChange={setPage} />}
      </div>
    </section>
  )
}

export default DiscoverPage
