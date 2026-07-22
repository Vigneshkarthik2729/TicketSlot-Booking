import { useEffect, useState } from 'react'
import { adminApi } from '../../api'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function BookingDashboard() {
  const [summary, setSummary] = useState(null)
  const [bookings, setBookings] = useState([])
  const [status, setStatus] = useState('')
  const [userId, setUserId] = useState('')
  const [eventId, setEventId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refunding, setRefunding] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [dash, list] = await Promise.all([
        adminApi.dashboard(),
        adminApi.bookings({
          status: status || undefined,
          userId: userId.trim() || undefined,
          eventId: eventId.trim() || undefined,
        }),
      ])
      setSummary(dash.data)
      setBookings(list.data?.bookings || [])
    } catch (err) {
      setError(err.message || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [status])

  const handleFilter = (e) => {
    e.preventDefault()
    load()
  }

  const handleRefund = async (bookingId) => {
    if (!window.confirm('Cancel booking and refund wallet?')) return
    setRefunding(bookingId)
    try {
      await adminApi.refund(bookingId)
      await load()
    } catch (err) {
      setError(err.message || 'Refund failed')
    } finally {
      setRefunding(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Booking dashboard</h1>
          <p className="mt-1 text-sm text-ink-500">
            Monitor reservations across all events.
          </p>
        </div>
        <form
          onSubmit={handleFilter}
          className="flex flex-wrap items-end gap-2"
        >
          <div>
            <label className="mb-1 block text-xs text-ink-500">User ID</label>
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Optional"
              className="w-36 rounded-lg border border-ink-200 bg-white px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-500">Event ID</label>
            <input
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              placeholder="Optional"
              className="w-36 rounded-lg border border-ink-200 bg-white px-2 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-500">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">All statuses</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="PENDING">PENDING</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-ink-900 px-3 py-2 text-sm font-medium text-white"
          >
            Filter
          </button>
        </form>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Users', value: summary?.totalUsers ?? '—' },
          { label: 'Events', value: summary?.totalEvents ?? '—' },
          { label: 'Bookings', value: summary?.totalBookings ?? '—' },
          {
            label: 'Revenue',
            value: summary
              ? `₹${Number(summary.revenue?.rupees ?? 0).toLocaleString('en-IN')}`
              : '—',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-ink-200 bg-white px-5 py-4"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-ink-400">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Seats</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-ink-50/50">
                    <td className="px-4 py-3 font-medium text-ink-700">
                      {String(booking._id).slice(-6)}
                    </td>
                    <td className="px-4 py-3 text-ink-800">
                      {booking.userId?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-600">
                      {booking.eventId?.title || '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-600">
                      {(booking.seatIds || []).length}
                    </td>
                    <td className="px-4 py-3 text-ink-800">
                      ₹
                      {Number(booking.amount?.rupees ?? 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={booking.bookingStatus} />
                    </td>
                    <td className="px-4 py-3">
                      {booking.bookingStatus === 'CONFIRMED' && (
                        <button
                          type="button"
                          disabled={refunding === booking._id}
                          onClick={() => handleRefund(booking._id)}
                          className="text-sm font-medium text-rose-600 hover:text-rose-700 disabled:opacity-50"
                        >
                          {refunding === booking._id ? '…' : 'Refund'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-ink-400">
                      No bookings
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
