import { Link } from 'react-router-dom'
import { assetUrl } from '../api/client.js'
import { formatMoney } from '../utils/money.js'

function ListingCard({ listing }) {
  const { condition, collectionLocation } = listing.attributes
  const image = assetUrl(listing.images?.[0])

  return (
    <article className="listing-card">
      {image && <img src={image} alt="" loading="lazy" />}
      <div className="listing-card-body">
        <h2>
          <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
        </h2>
        <p>
          <strong>{formatMoney(listing.price)}</strong>
          {listing.price > 0 && ' / day'}
        </p>
        <p className="listing-card-info">
          Condition: {condition}
          <br />
          Collect at: {collectionLocation}
        </p>
        {!listing.requestable && <p className="listing-card-unavailable">Unavailable</p>}
      </div>
    </article>
  )
}

export default ListingCard
