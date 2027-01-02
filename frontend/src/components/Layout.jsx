import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'

// The frame shared by every page. <Outlet /> is where the current route's page renders.
function Layout() {
  return (
    <>
      <Header />
      <main className="app">
        <Outlet />
      </main>
    </>
  )
}

export default Layout
