import Header from './Header.jsx'

// The frame shared by every page. Once routing is added, `children` becomes <Outlet />.
function Layout({ children }) {
  return (
    <>
      <Header />
      <main className="app">{children}</main>
    </>
  )
}

export default Layout
