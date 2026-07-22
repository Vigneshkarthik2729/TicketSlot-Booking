import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { bookingsApi } from '../../api'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function BookingHistory() {
  const { state } = useLocation()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const { data } = await bookingsApi.history()
        if (!cancelled) setBookings(data.bookings || [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load bookings')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-ink-900">My bookings</h1>
        <p className="mt-1 text-sm text-ink-500">
          Past and upcoming reservations.
        </p>
      </div>

      {state?.justBooked && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Booking confirmed
          {state.bookingId ? ` — ${state.bookingId}` : ''}.
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-ink-400">Loading…</p>
      ) : bookings.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-500">
          No bookings yet.{' '}
          <Link to="/events" className="font-medium text-brand-700">
            Browse events
          </Link>
        </p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article
              key={booking._id}
              className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-ink-900">
                      {booking.eventId?.title || 'Event'}
                    </h2>
                    <StatusBadge status={booking.bookingStatus} />
                  </div>
                  <p className="mt-1 text-sm text-ink-500">
                    {booking.eventId?.venue}
                    {booking.eventId?.eventDate
                      ? ` · ${new Date(booking.eventId.eventDate).toLocaleDateString('en-IN')}`
                      : ''}
                  </p>
                </div>
                <p className="text-sm font-medium text-ink-400">{booking._id}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-ink-100 pt-4">
                <div className="text-sm">
                  <p className="text-ink-500">Seats</p>
                  <p className="mt-0.5 font-medium text-ink-800">
                    {(booking.seatIds || [])
                      .map((s) => s.seatNumber || s)
                      .join(', ')}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-ink-500">Amount</p>
                  <p className="mt-0.5 text-lg font-semibold text-ink-900">
                    ₹
                    {Number(
                      booking.amount?.rupees ?? 0
                    ).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
