import { useUser } from '../hooks/useUser.js'
import { formatDateTime } from '../utils/dates.js'
import { STATUS_LABELS } from '../utils/transactions.js'

function TransactionHistory({ history }) {
  const { users } = useUser()

  return (
    <ol className="transaction-history">
      {history.map(({ status, changedBy, changedAt, reason }) => (
        // a status can only happen once in a rental
        <li key={status}>
          <strong>{status === 'pending' ? 'Requested' : STATUS_LABELS[status]}</strong> by{' '}
          {users.find((user) => user.id === changedBy)?.name ?? 'Unknown user'}, {formatDateTime(changedAt)}
          {reason && <> ({reason})</>}
        </li>
      ))}
    </ol>
  )
}

export default TransactionHistory
