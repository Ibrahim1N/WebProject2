const FINISHED = ['completed', 'rejected', 'withdrawn', 'cancelled']
const wasCollected = ({ status }) => status === 'in_progress' || status === 'completed'
const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0)
const byStartDate = (a, b) => a.requestDetails.startDate.localeCompare(b.requestDetails.startDate)

export function dashboardNumbers(transactions, userId) {
  const lent = transactions.filter((row) => row.providerId === userId)
  const borrowed = transactions.filter((row) => row.consumerId === userId)
  const returned = (rows) => rows.filter((row) => row.status === 'completed')

  return {
    lent: sum(lent.filter(wasCollected), 'quantity'),
    borrowed: sum(borrowed.filter(wasCollected), 'quantity'),
    // money only counts after the return, because until then the rental can still fall through
    earned: sum(returned(lent), 'totalPrice'),
    spent: sum(returned(borrowed), 'totalPrice'),
    upcomingReturns: transactions.filter((row) => row.status === 'in_progress' && !row.overdue).length,
    overdue: transactions.filter((row) => row.overdue).length,
  }
}

// every transaction ends up in exactly one of the three groups
export function groupTransactions(transactions, userId) {
  const needsAction = (row) => row.overdue || (row.status === 'pending' && row.providerId === userId)
  const isFinished = (row) => FINISHED.includes(row.status)

  return {
    urgent: transactions.filter(needsAction).sort(byStartDate),
    current: transactions.filter((row) => !needsAction(row) && !isFinished(row)).sort(byStartDate),
    past: transactions.filter(isFinished),
  }
}

const SORTS = {
  newest: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  oldest: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
  price: (a, b) => b.totalPrice - a.totalPrice,
}

export function filterHistory(past, userId, { role, status, sort }) {
  return past
    .filter((row) => role === 'all' || (role === 'provider' ? row.providerId : row.consumerId) === userId)
    .filter((row) => status === 'all' || row.status === status)
    .sort(SORTS[sort])
}
