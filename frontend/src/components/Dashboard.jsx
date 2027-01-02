import { errorMessage } from '../api/client.js'
import { useAllTransactions } from '../hooks/useAllTransactions.js'
import { dashboardNumbers, groupTransactions } from '../utils/dashboard.js'
import { formatMoney } from '../utils/money.js'
import RentalHistory from './RentalHistory.jsx'
import StatTiles from './StatTiles.jsx'
import TransactionList from './TransactionList.jsx'

function Dashboard({ userId }) {
  const { data: transactions, error, reload } = useAllTransactions(userId)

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
  if (!transactions) return <p role="status">Loading...</p>

  const numbers = dashboardNumbers(transactions, userId)
  const { urgent, current, past } = groupTransactions(transactions, userId)
  const money = (amount) => formatMoney(amount, { freeLabel: false })

  return (
    <>
      <h2>Needs your attention</h2>
      {urgent.length > 0 ? <TransactionList transactions={urgent} heading="h3" /> : <p>Nothing urgent right now.</p>}

      <h2>In numbers</h2>
      <StatTiles
        stats={[
          { label: 'Items lent', value: numbers.lent },
          { label: 'Items borrowed', value: numbers.borrowed },
          { label: 'Money earned', value: money(numbers.earned) },
          { label: 'Money spent', value: money(numbers.spent) },
          { label: 'Upcoming returns', value: numbers.upcomingReturns },
          { label: 'Overdue rentals', value: numbers.overdue },
        ]}
      />
      <p className="stats-note">Money is counted once the item has been returned.</p>

      <h2>Active and upcoming</h2>
      {current.length > 0 ? <TransactionList transactions={current} heading="h3" /> : <p>No active or upcoming rentals.</p>}

      <h2>Past rentals</h2>
      {past.length > 0 ? <RentalHistory transactions={past} userId={userId} /> : <p>No past rentals yet.</p>}
    </>
  )
}

export default Dashboard
