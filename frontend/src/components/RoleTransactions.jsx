import { errorMessage } from '../api/client.js'
import { getTransactions } from '../api/transactions.js'
import { useApi } from '../hooks/useApi.js'
import Pagination from './Pagination.jsx'
import TransactionList from './TransactionList.jsx'

const EMPTY_TEXT = {
  provider: 'Nobody has requested your items yet.',
  consumer: "You haven't requested anything yet.",
}

// one side of the transactions: role is "provider" or "consumer"
function RoleTransactions({ userId, role, page, onPageChange }) {
  const { data, loading, error, reload } = useApi(
    (signal) => getTransactions(userId, { role, page, limit: 10, sort: 'createdAt', order: 'desc' }, { signal }),
    [userId, role, page],
  )

  if (error) {
    return (
      <div role="alert">
        <p>{errorMessage(error)}</p>
        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    )
  }
  if (!data) return <p role="status">Loading...</p>
  if (data.pagination.totalItems === 0) return <p>{EMPTY_TEXT[role]}</p>
  if (!loading && data.data.length === 0) {
    return (
      <p>
        This page doesn&apos;t exist.{' '}
        <button type="button" onClick={() => onPageChange(1)}>
          Go to page 1
        </button>
      </p>
    )
  }

  return (
    <div className={loading ? 'results-loading' : undefined} aria-busy={loading}>
      <TransactionList transactions={data.data} />
      <Pagination pagination={data.pagination} onPageChange={onPageChange} />
    </div>
  )
}

export default RoleTransactions
