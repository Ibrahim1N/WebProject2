import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../config/navigation.js'
import { UserSwitcher } from './UserSwitcher.jsx'

// `end` stops Discover ("/") from counting as active on every other page.
function Header() {
  return (
    <header className="header">
      <span className="header-brand">CampusShare</span>
      <nav aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.id} to={item.path} end={item.path === '/'}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="header-user">
        <UserSwitcher />
      </div>
    </header>
  )
}

export default Header
