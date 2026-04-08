import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('jwt_token'))
  const [loading, setLoading] = useState(true)

  const parseJwt = (t) => {
    try {
      const base64Payload = t.split('.')[1]
      const payload = atob(base64Payload)
      return JSON.parse(payload)
    } catch {
      return null
    }
  }

  useEffect(() => {
    if (token) {
      const payload = parseJwt(token)
      if (payload) {
        const now = Date.now() / 1000
        if (payload.exp && payload.exp < now) {
          logout()
        } else {
          setUser({
            id: payload.sub || payload.id,
            username: payload.username,
            discordId: payload.discordId,
            role: payload.role || 'member',
          })
        }
      } else {
        logout()
      }
    }
    setLoading(false)
  }, [token])

  const login = useCallback((newToken, userData) => {
    localStorage.setItem('jwt_token', newToken)
    setToken(newToken)
    if (userData) {
      setUser(userData)
    } else {
      const payload = parseJwt(newToken)
      if (payload) {
        setUser({
          id: payload.sub || payload.id,
          username: payload.username,
          discordId: payload.discordId,
          role: payload.role || 'member',
        })
      }
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('jwt_token')
    setToken(null)
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'admin' || user?.role === 'ADMIN'

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isAdmin, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
