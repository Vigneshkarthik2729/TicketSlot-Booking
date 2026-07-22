import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { eventsApi, seatsApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function SeatSelection() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [eventRes, seatsRes] = await Promise.all([
        eventsApi.get(eventId),
        seatsApi.byEvent(eventId),
      ])
      setEvent(eventRes.data)
      setSeats(seatsRes.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load seats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [eventId])

  const byRow = useMemo(() => {
    const map = {}
    for (const seat of seats) {
      const row = seat.seatNumber?.replace(/\d+/g, '') || '?'
      if (!map[row]) map[row] = []
      map[row].push(seat)
    }
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true }))
    )
    return map
  }, [seats])

  const rows = Object.keys(byRow).sort()

  const toggleSeat = (seat) => {
    if (seat.status === 'BOOKED') return
    if (
      seat.status === 'RESERVED' &&
      !selected.includes(seat._id)
    ) {
      // Allow selecting only AVAILABLE seats (or already selected for this session)
      return
    }
    if (seat.status !== 'AVAILABLE' && !selected.includes(seat._id)) return

    setSelected((prev) =>
      prev.includes(seat._id)
        ? prev.filter((id) => id !== seat._id)
        : [...prev, seat._id]
    )
  }

  const selectedSeats = seats.filter((s) => selected.includes(s._id))
  const totalRupees = selectedSeats.reduce(
    (sum, s) => sum + (s.price?.rupees ?? 0),
    0
  )

  const handleContinue = async () => {
    if (!selected.length) return
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${eventId}/seats` } })
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const { data } = await seatsApi.reserve({
        eventId,
        seatIds: selected,
      })

      navigate('/booking/confirm', {
        state: {
          eventId,
          eventTitle: event.title,
          venue: event.venue,
          eventDate: event.eventDate,
          seats: data.seats,
          seatIds: selected,
          total: data.total,
          reservedUntil: data.reservedUntil,
        },
      })
    } catch (err) {
      setError(err.message || 'Reservation failed')
      await load()
      setSelected([])
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="py-12 text-center text-sm text-ink-400">Loading seats…</p>
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/events"
          className="text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          ← Back to events
        </Link>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          {event?.title || 'Event'}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {event?.venue}
          {event?.eventDate
            ? ` · ${new Date(event.eventDate).toLocaleString('en-IN')}`
            : ''}
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {seats.length === 0 ? (
        <p className="rounded-2xl border border-ink-200 bg-white p-8 text-center text-sm text-ink-500">
          No seats configured for this event yet.
        </p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="rounded-2xl border border-ink-200 bg-white p-4 sm:p-6">
            <div className="mb-8 flex justify-center">
              <div className="w-3/4 rounded-t-full bg-ink-800 py-2 text-center text-xs font-medium tracking-widest text-ink-200">
                STAGE
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="mx-auto inline-block min-w-max space-y-2">
                {rows.map((row) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-5 text-center text-xs font-medium text-ink-400">
                      {row}
                    </span>
                    <div className="flex gap-1.5">
                      {byRow[row].map((seat) => {
                        const isSelected = selected.includes(seat._id)
                        let cls =
                          'h-8 min-w-8 rounded-md px-1 text-[10px] font-medium transition '
                        if (seat.status === 'BOOKED') {
                          cls += 'cursor-not-allowed bg-ink-200 text-ink-400'
                        } else if (seat.status === 'RESERVED' && !isSelected) {
                          cls += 'cursor-not-allowed bg-amber-200 text-amber-800'
                        } else if (isSelected) {
                          cls += 'bg-brand-600 text-white'
                        } else {
                          cls +=
                            'cursor-pointer bg-brand-50 text-brand-800 hover:bg-brand-200'
                        }
                        return (
                          <button
                            key={seat._id}
                            type="button"
                            disabled={
                              seat.status === 'BOOKED' ||
                              (seat.status === 'RESERVED' && !isSelected)
                            }
                            onClick={() => toggleSeat(seat)}
                            className={cls}
                            title={`${seat.seatNumber} · ₹${seat.price?.rupees ?? 0}`}
                          >
                            {seat.seatNumber.replace(/^[A-Za-z]+/, '') ||
                              seat.seatNumber}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-ink-500">
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-brand-50 ring-1 ring-brand-200" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-brand-600" />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-amber-200" />
                Reserved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-ink-200" />
                Booked
              </span>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-ink-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-ink-900">Your selection</h2>
            {selectedSeats.length === 0 ? (
              <p className="mt-3 text-sm text-ink-400">Tap seats to select them.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedSeats.map((s) => (
                  <span
                    key={s._id}
                    className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800"
                  >
                    {s.seatNumber}
                  </span>
                ))}
              </div>
            )}
            <dl className="mt-6 space-y-2 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Seats</dt>
                <dd className="font-medium text-ink-800">{selected.length}</dd>
              </div>
              <div className="flex justify-between text-base">
                <dt className="font-semibold text-ink-900">Total</dt>
                <dd className="font-semibold text-ink-900">
                  ₹{totalRupees.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              disabled={!selected.length || submitting}
              onClick={handleContinue}
              className="mt-5 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'Reserving…' : 'Reserve & continue'}
            </button>
            <p className="mt-2 text-center text-xs text-ink-400">
              Holds seats for 5 minutes
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
