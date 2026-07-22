const API_URL =
  import.meta.env.VITE_API_URL || 'https://ticketslot-booking.onrender.com/api'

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

/** Wake a sleeping Render free-tier instance (best-effort). */
export async function wakeApi(timeoutMs = 60000) {
  const base = API_URL.replace(/\/api\/?$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    await fetch(`${base}/health`, { signal: controller.signal })
  } catch {
    // ignore — caller will surface the real API error
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Shared fetch wrapper — attaches JWT and normalizes { success, message, data }.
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
      `Cannot reach API at ${API_URL}. If using Render free tier, wait ~60s for wake-up, then refresh. Also verify /health returns JSON (not 404).`,
      0
    )
  }

  let body = null
  const text = await res.text()
  try {
    body = text ? JSON.parse(text) : null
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

    const fallback =
      res.status === 404
        ? `API 404 at ${API_URL}${path}. Render Root Directory must be "server" (or use the monorepo start script), then redeploy.`
        : `Request failed (${res.status})`

    throw new ApiError(body?.message || fallback, res.status, body?.data ?? null)
  }

  return body
}

export { API_URL, clearSession, TOKEN_KEY, USER_KEY }
