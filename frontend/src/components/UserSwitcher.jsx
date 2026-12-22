import { errorMessage } from '../api/client.js'
import { useUser } from '../hooks/useUser.js'

export function UserSwitcher() {
  const { users, user, userId, switchUser, loading, error, reload } = useUser()

  return (
    <div className="user-switcher">
      <label htmlFor="user-switcher-select">Active user</label>
      <select
        id="user-switcher-select"
        value={userId ?? ''}
        disabled={loading}
        onChange={(event) => switchUser(event.target.value)}
      >
        <option value="">{loading ? 'Loading users...' : 'Choose a user'}</option>
        {users.map((item) => {
          const rolesText = Array.isArray(item.roles) && item.roles.length > 0
            ? ` (${item.roles.join(', ')})`
            : ''
          return (
            <option key={item.id} value={item.id}>
              {item.name}{rolesText}
            </option>
          )
        })}
      </select>

      {error && (
        <div className="user-switcher__error" role="alert">
          <span>{errorMessage(error)}</span>
          <button type="button" onClick={reload}>Try again</button>
        </div>
      )}

      {user && (
        <div className="user-switcher__selected">
          <strong>{user.name}</strong>
          <div className="user-switcher__roles">
            {user.roles?.map((role) => (
              <span key={role} className="user-switcher__badge">{role}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
