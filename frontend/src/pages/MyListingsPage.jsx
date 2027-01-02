import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client.js'
import MyListings from '../components/MyListings.jsx'
import { useUser } from '../hooks/useUser.js'
import '../styles/my-listings.css'

function MyListingsPage() {
  const { user, userId, loading, error } = useUser()

  function renderContent() {
    if (error) return <p role="alert">{errorMessage(error)}</p>
    if (loading) return <p role="status">Loading...</p>
    if (!user) return <p>Choose a user first.</p>
    if (!user.roles.includes('provider')) return <p>{user.name} is not a provider, so they can&apos;t list items.</p>

    return (
      <>
        <Link to="/my-listings/new">Add a new item</Link>
        {/* the key starts fresh for each user, so nobody sees the previous user's items */}
        <MyListings key={userId} userId={userId} />
      </>
    )
  }

  return (
    <section>
      <h1>My Listings</h1>
      {renderContent()}
    </section>
  )
}

export default MyListingsPage
