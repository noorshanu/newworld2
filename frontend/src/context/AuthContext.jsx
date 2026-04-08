import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { API_BASE } from '../lib/apiBase'

const USERS_KEY = 'nwchat_users'
const SESSION_KEY = 'nwchat_session'
const ACCESS_TOKEN_KEY = 'nwchat_access_token'
const REFRESH_TOKEN_KEY = 'nwchat_refresh_token'

/**
 * Demo auth: profiles in localStorage. Replace with API + httpOnly cookies.
 * When VITE_API_URL is set, login/signup can use the Nest API and store JWTs for chat.
 */

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeSession(profile) {
  if (!profile) localStorage.removeItem(SESSION_KEY)
  else localStorage.setItem(SESSION_KEY, JSON.stringify(profile))
}

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isReady: false,
  accessToken: null,
  signup: () => ({ ok: false, error: 'Not initialized' }),
  login: () => ({ ok: false, error: 'Not initialized' }),
  loginWithApi: async () => ({ ok: false, error: 'Not initialized' }),
  signupWithApi: async () => ({ ok: false, error: 'Not initialized' }),
  applyAuthResponse: () => false,
  authFetch: async () => new Response(null, { status: 401 }),
  logout: () => {},
  updateProfile: () => {},
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)
  const [accessToken, setAccessToken] = useState(null)
  const [refreshToken, setRefreshToken] = useState(null)
  const refreshInFlightRef = useRef(null)

  useLayoutEffect(() => {
    try {
      const session = readSession()
      const at = localStorage.getItem(ACCESS_TOKEN_KEY)
      const rt = localStorage.getItem(REFRESH_TOKEN_KEY)
      setAccessToken(at)
      setRefreshToken(rt)
      if (session?.email) setUser(session)
    } finally {
      setIsReady(true)
    }
  }, [])

  const signup = useCallback(({ name, email, gender, password, referral }) => {
    const normalized = email.trim().toLowerCase()
    const users = readUsers()
    if (users.some((u) => u.email === normalized)) {
      return { ok: false, error: 'This email is already registered.' }
    }
    const record = {
      name: name.trim(),
      email: normalized,
      gender,
      password,
      referral: referral?.trim() ? referral.trim() : undefined,
    }
    users.push(record)
    writeUsers(users)
    const profile = {
      name: record.name,
      email: record.email,
      gender: record.gender,
      referral: record.referral,
    }
    setUser(profile)
    writeSession(profile)
    return { ok: true }
  }, [])

  const login = useCallback(({ email, password }) => {
    const normalized = email.trim().toLowerCase()
    const users = readUsers()
    const found = users.find((u) => u.email === normalized)
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password.' }
    }
    const profile = {
      name: found.name,
      email: found.email,
      gender: found.gender,
      referral: found.referral,
    }
    setUser(profile)
    writeSession(profile)
    return { ok: true }
  }, [])

  /** Persist tokens + profile from /auth/login or /auth/verify-email response. */
  const applyAuthResponse = useCallback((data) => {
    if (!data?.accessToken || !data?.refreshToken) return false
    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken)
    setAccessToken(data.accessToken)
    setRefreshToken(data.refreshToken)
    const u = data.user || {}
    const profile = {
      id: u.id,
      name: u.displayName || u.email?.split('@')[0] || 'User',
      email: u.email,
      gender: 'unspecified',
      referral: undefined,
      isAdmin: Boolean(u.isAdmin),
    }
    setUser(profile)
    writeSession(profile)
    return true
  }, [])

  const refreshWithToken = useCallback(async (token) => {
    if (!API_BASE || !token) return null
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return null
    return data
  }, [])

  /**
   * Authenticated fetch with one-time refresh retry on 401.
   * If refresh fails, user is logged out and caller gets 401.
   */
  const authFetch = useCallback(
    async (url, init = {}) => {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY)
      const headers = new Headers(init.headers || {})
      if (token) headers.set('Authorization', `Bearer ${token}`)
      const first = await fetch(url, { ...init, headers })
      if (first.status !== 401) return first

      const currentRefresh = localStorage.getItem(REFRESH_TOKEN_KEY)
      if (!currentRefresh) {
        setUser(null)
        setAccessToken(null)
        setRefreshToken(null)
        writeSession(null)
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
        return first
      }

      if (!refreshInFlightRef.current) {
        refreshInFlightRef.current = refreshWithToken(currentRefresh)
          .then((data) => {
            if (!data || !applyAuthResponse(data)) return null
            return data
          })
          .finally(() => {
            refreshInFlightRef.current = null
          })
      }

      const refreshed = await refreshInFlightRef.current
      if (!refreshed?.accessToken) {
        setUser(null)
        setAccessToken(null)
        setRefreshToken(null)
        writeSession(null)
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
        return first
      }

      const retryHeaders = new Headers(init.headers || {})
      retryHeaders.set('Authorization', `Bearer ${refreshed.accessToken}`)
      return fetch(url, { ...init, headers: retryHeaders })
    },
    [applyAuthResponse, refreshWithToken],
  )

  const loginWithApi = useCallback(async ({ email, password }) => {
    if (!API_BASE) {
      return { ok: false, error: 'VITE_API_URL is not set. Add it to use server login.' }
    }
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const msg =
        Array.isArray(data?.message) ? data.message.join(', ') : data?.message || data?.error
      return { ok: false, error: msg || 'Server login failed.' }
    }
    applyAuthResponse(data)
    return { ok: true }
  }, [applyAuthResponse])

  const signupWithApi = useCallback(
    async ({ name, email, password, referral }) => {
      if (!API_BASE) {
        return { ok: false, error: 'VITE_API_URL is not set.' }
      }
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          displayName: name.trim(),
          referralCode: referral?.trim() || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const msg =
          Array.isArray(data?.message) ? data.message.join(', ') : data?.message || data?.error
        return { ok: false, error: msg || 'Registration failed.' }
      }
      return { ok: true, message: data.message || 'Check your email to verify your account.' }
    },
    [],
  )

  const logout = useCallback(() => {
    setUser(null)
    setAccessToken(null)
    setRefreshToken(null)
    writeSession(null)
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }, [])

  const updateProfile = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      writeSession(next)
      const users = readUsers()
      const idx = users.findIndex((u) => u.email === prev.email)
      if (idx >= 0) {
        users[idx] = { ...users[idx], ...patch }
        writeUsers(users)
      }
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.email),
      isReady,
      accessToken,
      signup,
      login,
      loginWithApi,
      signupWithApi,
      applyAuthResponse,
      authFetch,
      logout,
      updateProfile,
    }),
    [
      user,
      isReady,
      accessToken,
      signup,
      login,
      loginWithApi,
      signupWithApi,
      applyAuthResponse,
      authFetch,
      logout,
      updateProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
