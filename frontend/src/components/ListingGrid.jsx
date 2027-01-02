import ListingCard from './ListingCard.jsx'

// Draws one card for each item. The parent decides which items to pass in.
function ListingGrid({ items }) {
  return (
    <div className="listing-grid">
      {items.map((item) => (
        <ListingCard key={item.id} />
      ))}
    </div>
  )
}

export default ListingGrid
