import { Link } from 'react-router-dom'

// Shown for any address that doesn't match a route.
function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/">Back to Discover</Link>
    </section>
  )
}

export default NotFoundPage
