import { STATUS_LABELS } from '../utils/transactions.js'

function TransactionStatus({ transaction }) {
  const { status, overdue, expired } = transaction

  return (
    <span className="transaction-statuses">
      <span className={`transaction-status transaction-status-${status}`}>{STATUS_LABELS[status]}</span>
      {overdue && <span className="transaction-status transaction-status-late">Overdue</span>}
      {expired && <span className="transaction-status transaction-status-late">Expired</span>}
    </span>
  )
}

export default TransactionStatus
