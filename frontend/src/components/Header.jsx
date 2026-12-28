import { NAV_ITEMS } from '../config/navigation.js'
import { UserSwitcher } from './UserSwitcher.jsx'

// The buttons do nothing yet. Later each one becomes a <NavLink to={item.path}>.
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
      <div className="header-user">
        <UserSwitcher />
      </div>
    </header>
  )
}

export default Header
