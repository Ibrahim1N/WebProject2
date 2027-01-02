import { useState } from 'react'
import { filterHistory } from '../utils/dashboard.js'
import Pagination from './Pagination.jsx'
import TransactionList from './TransactionList.jsx'

const PAGE_SIZE = 5

function RentalHistory({ transactions, userId }) {
  const [filters, setFilters] = useState({ role: 'all', status: 'all', sort: 'newest' })
  const [page, setPage] = useState(1)

  function handleChange(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value })
    setPage(1)
  }

  const rows = filterHistory(transactions, userId, filters)
  const totalPages = Math.ceil(rows.length / PAGE_SIZE)

  return (
    <>
      <div className="history-filters">
        <label>
          Show
          <select name="role" value={filters.role} onChange={handleChange}>
            <option value="all">Lent and borrowed</option>
            <option value="provider">Lent</option>
            <option value="consumer">Borrowed</option>
          </select>
        </label>
        <label>
          Status
          <select name="status" value={filters.status} onChange={handleChange}>
            <option value="all">All</option>
            <option value="completed">Returned</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>
          Sort by
          <select name="sort" value={filters.sort} onChange={handleChange}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="price">Highest price</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <p>No past rentals match.</p>
      ) : (
        <TransactionList transactions={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} heading="h3" />
      )}
      <Pagination
        pagination={{ page, totalPages, hasPreviousPage: page > 1, hasNextPage: page < totalPages }}
        onPageChange={setPage}
      />
    </>
  )
}

export default RentalHistory
