import { Link } from 'react-router-dom'
import { assetUrl } from '../api/client.js'
import { formatMoney } from '../utils/money.js'

const STATUS_LABELS = { active: 'Active', inactive: 'Paused', archived: 'Archived' }

function MyListingRow({ listing, busy, error, onPause, onActivate, onArchive }) {
  const { id, title, price, quantity, status } = listing
  const image = assetUrl(listing.images?.[0])

  return (
    <li className="my-listing">
      {image && <img src={image} alt="" loading="lazy" />}
      <div className="my-listing-info">
        <h2>{title}</h2>
        <p>
          {formatMoney(price)}
          {price > 0 && ' / day'} · Quantity: {quantity}
        </p>
        <span className={`my-listing-status my-listing-status-${status}`}>{STATUS_LABELS[status]}</span>
      </div>

      {status !== 'archived' && (
        <div className="my-listing-actions">
          <Link to={`/my-listings/${id}/edit`} aria-label={`Edit ${title}`}>
            Edit
          </Link>
          {status === 'active' ? (
            <button type="button" disabled={busy} aria-label={`Pause ${title}`} onClick={onPause}>
              Pause
            </button>
          ) : (
            <button type="button" disabled={busy} aria-label={`Activate ${title}`} onClick={onActivate}>
              Activate
            </button>
          )}
          <button type="button" disabled={busy} aria-label={`Archive ${title}`} onClick={onArchive}>
            Archive
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="my-listing-error">
          {error}
        </p>
      )}
    </li>
  )
}

export default MyListingRow
