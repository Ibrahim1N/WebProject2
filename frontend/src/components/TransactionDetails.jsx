import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client.js'
import { changeTransactionStatus, getTransaction } from '../api/transactions.js'
import { useApi } from '../hooks/useApi.js'
import { useUser } from '../hooks/useUser.js'
import { formatDate, rentalDays } from '../utils/dates.js'
import { formatMoney } from '../utils/money.js'
import { statusChangeError, transactionActions } from '../utils/transactions.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import TransactionHistory from './TransactionHistory.jsx'
import TransactionStatus from './TransactionStatus.jsx'

const LOAD_ERRORS = {
  403: 'Only the two people in this rental can see it.',
  404: "This rental doesn't exist.",
}

function TransactionDetails({ id, userId }) {
  const { users } = useUser()
  const { data, error, reload } = useApi((signal) => getTransaction(userId, id, { signal }), [userId, id])
  const [asking, setAsking] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')
  const busy = useRef(false)

  async function change(action) {
    // a ref, because two fast clicks can both come before the buttons are disabled
    if (busy.current) return
    busy.current = true
    setSaving(true)
    setMessage('')
    setProblem('')
    try {
      await changeTransactionStatus(userId, id, action.status)
      setMessage(action.done)
    } catch (changeError) {
      setProblem(statusChangeError(changeError))
    } finally {
      busy.current = false
      setSaving(false)
      setAsking(null)
      // also after an error, because the other person may have changed it
      reload()
    }
  }

  if (error) {
    return (
      <div role="alert">
        <p>{LOAD_ERRORS[error.status] ?? errorMessage(error)}</p>
        {!LOAD_ERRORS[error.status] && (
          <button type="button" onClick={reload}>
            Try again
          </button>
        )}
      </div>
    )
  }
  if (!data) return <p role="status">Loading...</p>

  const transaction = data.data
  const { listingId, consumerId, providerId, quantity, unitPrice, totalPrice, requestDetails, listingSnapshot } = transaction
  const isProvider = providerId === userId
  const otherId = isProvider ? consumerId : providerId
  const days = rentalDays(requestDetails.startDate, requestDetails.endDate)
  const actions = transactionActions(transaction, userId)

  return (
    <>
      <h1>
        <Link to={`/listings/${listingId}`}>{listingSnapshot.title}</Link>
      </h1>
      <TransactionStatus transaction={transaction} />
      {transaction.overdue && (
        <p className="transaction-warning">
          This item should have been returned by {formatDate(requestDetails.endDate)}.
        </p>
      )}

      <p role="status">{message}</p>
      {problem && (
        <p role="alert" className="transaction-warning">
          {problem}
        </p>
      )}

      {actions.length > 0 && (
        <div className="transaction-actions">
          {actions.map((action) => (
            <button
              key={action.status}
              type="button"
              disabled={saving || Boolean(action.blocked)}
              onClick={() => (action.question ? setAsking(action) : change(action))}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      {actions.map((action) => action.blocked && <p key={action.status}>{action.blocked}</p>)}

      <dl className="transaction-facts">
        <dt>{isProvider ? 'Requested by' : 'Owner'}</dt>
        <dd>
          <Link to={`/users/${otherId}`}>{users.find((user) => user.id === otherId)?.name ?? 'Unknown user'}</Link>
        </dd>
        <dt>Dates</dt>
        <dd>
          {formatDate(requestDetails.startDate)} – {formatDate(requestDetails.endDate)} ({days} {days === 1 ? 'day' : 'days'})
        </dd>
        <dt>Quantity</dt>
        <dd>{quantity}</dd>
        <dt>Total price</dt>
        <dd>
          {formatMoney(totalPrice)}
          {totalPrice > 0 && ` (${formatMoney(unitPrice)} × ${days} × ${quantity})`}
        </dd>
        <dt>Collect at</dt>
        <dd>{listingSnapshot.collectionLocation}</dd>
        {transaction.consumerNote && (
          <>
            <dt>Note</dt>
            <dd>{transaction.consumerNote}</dd>
          </>
        )}
      </dl>

      <h2>History</h2>
      <TransactionHistory history={transaction.statusHistory} />

      {asking && (
        <ConfirmDialog
          title={asking.question}
          confirmLabel={asking.label}
          cancelLabel="Go back"
          busy={saving}
          onCancel={() => setAsking(null)}
          onConfirm={() => change(asking)}
        >
          <p>You can&apos;t undo this.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default TransactionDetails
