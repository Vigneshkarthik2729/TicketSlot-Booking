import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { authApi, walletApi } from '../api'

const AuthContext = createContext(null)

const TOKEN_KEY = 'tb_token'
const USER_KEY = 'tb_user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(readStoredUser)

  const persist = useCallback((nextToken, nextUser) => {
    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken)
    else localStorage.removeItem(TOKEN_KEY)

    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    else localStorage.removeItem(USER_KEY)

    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const applyAuthResponse = useCallback(
    (data) => {
      const u = data.user
      persist(data.token, {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        walletBalance: u.walletBalance,
        wallet: u.wallet,
      })
      return data
    },
    [persist]
  )

  const signup = useCallback(
    async (payload) => applyAuthResponse((await authApi.signup(payload)).data),
    [applyAuthResponse]
  )

  const login = useCallback(
    async (payload) => applyAuthResponse((await authApi.login(payload)).data),
    [applyAuthResponse]
  )

  const adminLogin = useCallback(
    async (payload) =>
      applyAuthResponse((await authApi.adminLogin(payload)).data),
    [applyAuthResponse]
  )

  const logout = useCallback(() => {
    persist(null, null)
  }, [persist])

  const refreshWallet = useCallback(async () => {
    if (!token) return null
    const { data } = await walletApi.get()
    setUser((prev) => {
      if (!prev) return prev
      const next = {
        ...prev,
        walletBalance: data.paise,
        wallet: { paise: data.paise, rupees: data.rupees },
      }
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      return next
    })
    return data
  }, [token])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      signup,
      login,
      adminLogin,
      logout,
      refreshWallet,
      walletRupees: user?.wallet?.rupees ?? (user?.walletBalance ?? 0) / 100,
    }),
    [token, user, signup, login, adminLogin, logout, refreshWallet]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
