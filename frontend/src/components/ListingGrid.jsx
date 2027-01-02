import ListingCard from './ListingCard.jsx'

function ListingGrid({ items }) {
  return (
    <div className="listing-grid">
      {items.map((item) => (
        <ListingCard key={item.id} listing={item} />
      ))}
    </div>
  )
}

export default ListingGrid
