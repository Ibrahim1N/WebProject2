import { useParams } from 'react-router-dom'
import { errorMessage } from '../api/client.js'
import TransactionDetails from '../components/TransactionDetails.jsx'
import { useUser } from '../hooks/useUser.js'
import '../styles/transactions.css'

function TransactionDetailsPage() {
  const { id } = useParams()
  const { userId, loading, error } = useUser()

  if (error) return <p role="alert">{errorMessage(error)}</p>
  if (loading) return <p role="status">Loading...</p>
  if (!userId) return <p>Choose a user first.</p>

  return (
    <section>
      {/* a different user or rental starts fresh, without the old messages */}
      <TransactionDetails key={`${userId}-${id}`} id={id} userId={userId} />
    </section>
  )
}

export default TransactionDetailsPage
