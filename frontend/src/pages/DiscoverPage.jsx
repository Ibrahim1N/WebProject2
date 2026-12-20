import ListingGrid from '../components/ListingGrid.jsx'

// Placeholder items so the grid has something to show. Later this page fetches
// listings from the API (with search, filters and pagination) and passes them to the grid instead.
const PLACEHOLDER_ITEMS = Array.from({ length: 12 }, (_, i) => ({ id: `placeholder-${i}` }))

function DiscoverPage() {
  return (
    <section>
      <h1>Discover</h1>
      <div className="discover-controls">{/* search, filters and sorting go here */}</div>
      <ListingGrid items={PLACEHOLDER_ITEMS} />
    </section>
  )
}

export default DiscoverPage
