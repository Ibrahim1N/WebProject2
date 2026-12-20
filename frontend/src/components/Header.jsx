import { NAV_ITEMS } from '../config/navigation.js'

// The buttons do nothing yet. Later each one becomes a <NavLink to={item.path}>,
// and the empty div on the right gets the user switcher.
function Header() {
  return (
    <header className="header">
      <span className="header-brand">CampusShare</span>
      <nav aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <button key={item.id} type="button">
            {item.label}
          </button>
        ))}
      </nav>
      <div className="header-user">{/* user switcher goes here */}</div>
    </header>
  )
}

export default Header
