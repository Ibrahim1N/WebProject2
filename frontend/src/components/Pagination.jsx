function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null
  const { page, totalPages, hasPreviousPage, hasNextPage } = pagination

  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" disabled={!hasPreviousPage} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button type="button" disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </nav>
  )
}

export default Pagination
