import { useCallback, useState } from 'react'
import { getUsers } from '../api/users.js'
import { useApi } from '../hooks/useApi.js'
import { UserContext } from './userContext.js'

const STORAGE_KEY = 'campusshare:userId'

function readSavedUserId() {
  try {
    return localStorage.getItem(STORAGE_KEY) || null
  } catch {
    return null
  }
}

export function UserProvider({ children }) {
  const [userId, setUserId] = useState(readSavedUserId)

  const { data, loading, error, reload } = useApi(
    (signal) => getUsers({ limit: 100 }, { signal }),
    [],
  )

  const users = data?.data ?? []

  const user = userId ? (users.find((item) => item.id === userId) ?? null) : null
  const resolvedUserId = loading ? userId : (user?.id ?? null)

  const switchUser = useCallback((id) => {
    const nextId = id || null
    setUserId(nextId)
    try {
      if (nextId) {
        localStorage.setItem(STORAGE_KEY, nextId)
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {}
  }, [])

  return (
    <UserContext.Provider
      value={{
        users,
        user,
        userId: resolvedUserId,
        switchUser,
        loading,
        error,
        reload,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}