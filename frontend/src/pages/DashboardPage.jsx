import { errorMessage } from '../api/client.js'
import Dashboard from '../components/Dashboard.jsx'
import { useUser } from '../hooks/useUser.js'
import '../styles/dashboard.css'
import '../styles/discovery.css'
import '../styles/transactions.css'

function DashboardPage() {
  const { userId, loading, error } = useUser()

  function renderContent() {
    if (error) return <p role="alert">{errorMessage(error)}</p>
    if (loading) return <p role="status">Loading...</p>
    if (!userId) return <p>Choose a user first.</p>
    // the key starts fresh for each user
    return <Dashboard key={userId} userId={userId} />
  }

  return (
    <section>
      <h1>Dashboard</h1>
      {renderContent()}
    </section>
  )
}

export default DashboardPage
