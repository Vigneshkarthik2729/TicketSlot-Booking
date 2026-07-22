import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { bookingsApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function BookingConfirmation() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { walletRupees, refreshWallet } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!state?.seatIds?.length) {
    return (
      <div className="py-20 text-center">
        <p className="text-ink-500">No booking in progress.</p>
        <Link
          to="/events"
          className="mt-4 inline-block text-sm font-medium text-brand-700"
        >
          Browse events
        </Link>
      </div>
    )
  }

  const totalRupees = state.total?.rupees ?? 0
  const seatLabels = (state.seats || []).map((s) => s.seatNumber).join(', ')

  const handleConfirm = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await bookingsApi.confirm({
        eventId: state.eventId,
        seatIds: state.seatIds,
      })
      await refreshWallet()
      navigate('/bookings', {
        replace: true,
        state: {
          justBooked: true,
          bookingId: data.booking?.id,
        },
      })
    } catch (err) {
      setError(err.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="text-center">
        <h1 className="font-display text-3xl text-ink-900">Confirm booking</h1>
        <p className="mt-1 text-sm text-ink-500">
          Review details before paying with your wallet.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-ink-900">{state.eventTitle}</h2>
        <p className="mt-1 text-sm text-ink-500">
          {state.venue}
          {state.eventDate
            ? ` · ${new Date(state.eventDate).toLocaleString('en-IN')}`
            : ''}
        </p>
        {state.reservedUntil && (
          <p className="mt-2 text-xs text-amber-700">
            Reservation expires at{' '}
            {new Date(state.reservedUntil).toLocaleTimeString('en-IN')}
          </p>
        )}

        <div className="mt-6 space-y-3 border-t border-ink-100 pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink-500">Seats</span>
            <span className="text-right font-medium text-ink-800">
              {seatLabels || state.seatIds.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-500">Wallet balance</span>
            <span className="font-medium text-ink-800">
              ₹{Number(walletRupees).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between border-t border-ink-100 pt-3 text-base">
            <span className="font-semibold text-ink-900">Total</span>
            <span className="font-semibold text-brand-700">
              ₹{Number(totalRupees).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? 'Confirming…' : 'Pay & confirm'}
        </button>
        <Link
          to={`/events/${state.eventId}/seats`}
          className="mt-3 block text-center text-sm font-medium text-ink-500 hover:text-ink-700"
        >
          Change seats
        </Link>
      </div>
    </div>
  )
}
