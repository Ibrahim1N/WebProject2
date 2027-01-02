import { Link, useSearchParams } from 'react-router-dom'
import { errorMessage } from '../api/client.js'
import RoleTransactions from '../components/RoleTransactions.jsx'
import { useUser } from '../hooks/useUser.js'
import '../styles/discovery.css'
import '../styles/transactions.css'

const TABS = [
  { role: 'provider', label: 'Requests for my items' },
  { role: 'consumer', label: 'My rentals' },
]

function TransactionsPage() {
  const { user, userId, loading, error } = useUser()
  // kept in the address, so "back" from a rental returns to the same tab and page
  const [searchParams, setSearchParams] = useSearchParams()

  function renderContent() {
    if (error) return <p role="alert">{errorMessage(error)}</p>
    if (loading) return <p role="status">Loading...</p>
    if (!user) return <p>Choose a user first.</p>

    const tabs = TABS.filter((tab) => user.roles.includes(tab.role))
    const role = tabs.some((tab) => tab.role === searchParams.get('role')) ? searchParams.get('role') : tabs[0].role
    const pageNumber = Number(searchParams.get('page'))
    const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1

    return (
      <>
        <nav className="transaction-tabs" aria-label="Transactions">
          {tabs.map((tab) => (
            <Link key={tab.role} to={`?role=${tab.role}`} aria-current={tab.role === role ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
        {/* the key stops one tab or user from showing the other's rentals while loading */}
        <RoleTransactions
          key={`${userId}-${role}`}
          userId={userId}
          role={role}
          page={page}
          onPageChange={(next) => setSearchParams({ role, page: next })}
        />
      </>
    )
  }

  return (
    <section>
      <h1>Transactions</h1>
      {renderContent()}
    </section>
  )
}

export default TransactionsPage
