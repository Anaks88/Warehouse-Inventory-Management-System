import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem('user')
    return cached ? JSON.parse(cached) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')))

  const persist = useCallback((nextUser, nextToken) => {
    setUser(nextUser)
    setToken(nextToken)
    if (nextUser && nextToken) {
      localStorage.setItem('user', JSON.stringify(nextUser))
      localStorage.setItem('token', nextToken)
    } else {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }, [])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    authService
      .profile()
      .then(({ data }) => {
        setUser(data.user)
        localStorage.setItem('user', JSON.stringify(data.user))
      })
      .catch(() => persist(null, null))
      .finally(() => setLoading(false))
  }, [token, persist])

  const login = async (credentials) => {
    const { data } = await authService.login(credentials)
    persist(data.user, data.token)
    return data
  }

  const register = async (payload) => {
    const { data } = await authService.register(payload)
    persist(data.user, data.token)
    return data
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch {
      // ignore logout errors
    } finally {
      persist(null, null)
    }
  }

  const hasPermission = useCallback(
    (permission) => user?.role?.permissions?.includes(permission) ?? false,
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      hasPermission,
    }),
    [user, token, loading, hasPermission],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
