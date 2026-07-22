const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const TOKEN_KEY = 'tb_token'
const USER_KEY = 'tb_user'

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Shared fetch wrapper — attaches JWT and normalizes { success, message, data }.
 * On 401, clears the stale session and sends the user back to login.
 */
export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new ApiError(
      `Cannot reach API at ${API_URL}. Is the server running?`,
      0
    )
  }

  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }

  if (!res.ok || body?.success === false) {
    if (res.status === 401) {
      clearSession()
      const isAdminPath = window.location.pathname.startsWith('/admin')
      const loginPath = isAdminPath ? '/admin/login' : '/login'
      if (!window.location.pathname.includes('/login')) {
        window.location.assign(loginPath)
      }
    }

    throw new ApiError(
      body?.message || `Request failed (${res.status})`,
      res.status,
      body?.data ?? null
    )
  }

  return body
}

export { API_URL, clearSession, TOKEN_KEY, USER_KEY }
