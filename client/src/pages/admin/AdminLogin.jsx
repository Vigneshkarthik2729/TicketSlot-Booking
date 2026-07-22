import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { adminLogin } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await adminLogin(form)
      navigate('/admin/events', { replace: true })
    } catch (err) {
      setError(err.message || 'Admin login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-ink-800 bg-ink-900 p-8">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
            A
          </span>
          <div>
            <p className="font-display text-xl text-white">TokenBook</p>
            <p className="text-xs text-ink-400">Admin access</p>
          </div>
        </div>

        <h1 className="text-xl font-semibold text-white">Admin sign in</h1>
        <p className="mt-1 text-sm text-ink-400">
          Manage events, seats, and transactions.
        </p>
        <p className="mt-3 rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-xs text-ink-400">
          Default: <span className="text-ink-200">admin@tokenbook.com</span> /{' '}
          <span className="text-ink-200">Admin@123</span>
        </p>

        {error && (
          <p className="mt-4 rounded-lg border border-rose-800 bg-rose-950/50 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-ink-300">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-ink-700 bg-ink-950 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              placeholder="admin@tokenbook.com"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-ink-300">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border border-ink-700 bg-ink-950 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Enter console'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-500">
          <Link to="/login" className="hover:text-ink-300">
            ← User login
          </Link>
        </p>
      </div>
    </div>
  )
}
