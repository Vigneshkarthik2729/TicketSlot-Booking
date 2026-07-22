import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api'

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const { data } = await adminApi.dashboard()
        if (!cancelled) setSummary(data)
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load dashboard')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    { label: 'Total users', value: summary?.totalUsers, to: null },
    { label: 'Total events', value: summary?.totalEvents, to: '/admin/events' },
    { label: 'Total bookings', value: summary?.totalBookings, to: '/admin/bookings' },
    {
      label: 'Revenue',
      value: summary
        ? `₹${Number(summary.revenue?.rupees ?? 0).toLocaleString('en-IN')}`
        : null,
      to: '/admin/transactions',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-500">
          Overview of users, events, bookings, and revenue.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-ink-400">Loading…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const inner = (
              <div className="rounded-xl border border-ink-200 bg-white px-5 py-4 transition hover:border-ink-300">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-semibold text-ink-900">
                  {card.value ?? '—'}
                </p>
              </div>
            )
            return card.to ? (
              <Link key={card.label} to={card.to}>
                {inner}
              </Link>
            ) : (
              <div key={card.label}>{inner}</div>
            )
          })}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { to: '/admin/events', label: 'Manage events' },
          { to: '/admin/seats', label: 'Manage seats' },
          { to: '/admin/bookings', label: 'View bookings' },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-lg border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-800 transition hover:border-brand-400 hover:text-brand-700"
          >
            {link.label} →
          </Link>
        ))}
      </div>
    </div>
  )
}
