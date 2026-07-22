import { useEffect, useMemo, useState } from 'react'
import { eventsApi, seatsApi } from '../../api'

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const SEATS_PER_ROW = 12

export default function SeatOverview() {
  const [events, setEvents] = useState([])
  const [eventId, setEventId] = useState('')
  const [seats, setSeats] = useState([])
  const [price, setPrice] = useState('450')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const { data } = await eventsApi.list({ status: 'PUBLISHED' })
        setEvents(data || [])
        if (data?.[0]?._id) setEventId(data[0]._id)
      } catch (err) {
        setError(err.message || 'Failed to load events')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const loadSeats = async (id) => {
    if (!id) return
    setError('')
    try {
      const { data } = await seatsApi.byEvent(id)
      setSeats(data || [])
    } catch (err) {
      setError(err.message || 'Failed to load seats')
      setSeats([])
    }
  }

  useEffect(() => {
    if (eventId) loadSeats(eventId)
  }, [eventId])

  const stats = useMemo(() => {
    const total = seats.length
    const available = seats.filter((s) => s.status === 'AVAILABLE').length
    const reserved = seats.filter((s) => s.status === 'RESERVED').length
    const booked = seats.filter((s) => s.status === 'BOOKED').length
    return { total, available, reserved, booked }
  }, [seats])

  const byRow = useMemo(() => {
    const map = {}
    for (const seat of seats) {
      const row = seat.seatNumber?.replace(/\d+/g, '') || '?'
      if (!map[row]) map[row] = []
      map[row].push(seat)
    }
    return map
  }, [seats])

  const handleBulkCreate = async () => {
    if (!eventId) return
    setCreating(true)
    setError('')
    setMessage('')
    try {
      const payload = {
        eventId,
        seats: ROWS.flatMap((row) =>
          Array.from({ length: SEATS_PER_ROW }, (_, i) => ({
            seatNumber: `${row}${i + 1}`,
            price: Number(price),
          }))
        ),
      }
      await seatsApi.bulkCreate(payload)
      setMessage(`Created ${ROWS.length * SEATS_PER_ROW} seats`)
      await loadSeats(eventId)
    } catch (err) {
      setError(err.message || 'Bulk create failed')
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-ink-400">Loading…</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Seat overview</h1>
          <p className="mt-1 text-sm text-ink-500">
            Occupancy map and bulk seat creation.
          </p>
        </div>
        <select
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          {events.length === 0 && <option value="">No events</option>}
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-ink-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">
            Price per seat (₹)
          </label>
          <input
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-32 rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <button
          type="button"
          disabled={!eventId || creating}
          onClick={handleBulkCreate}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {creating ? 'Creating…' : `Bulk create ${ROWS.length * SEATS_PER_ROW} seats`}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Total', value: stats.total },
          { label: 'Available', value: stats.available },
          { label: 'Reserved', value: stats.reserved },
          { label: 'Booked', value: stats.booked },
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

      <div className="rounded-2xl border border-ink-200 bg-white p-6">
        {seats.length === 0 ? (
          <p className="text-center text-sm text-ink-400">
            No seats yet — use bulk create.
          </p>
        ) : (
          <>
            <div className="mb-6 flex justify-center">
              <div className="w-2/3 rounded-t-full bg-ink-800 py-1.5 text-center text-[10px] tracking-widest text-ink-200">
                STAGE
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="mx-auto inline-block min-w-max space-y-1.5">
                {Object.keys(byRow)
                  .sort()
                  .map((row) => (
                    <div key={row} className="flex items-center gap-2">
                      <span className="w-4 text-center text-[10px] text-ink-400">
                        {row}
                      </span>
                      <div className="flex gap-1">
                        {byRow[row]
                          .sort((a, b) =>
                            a.seatNumber.localeCompare(b.seatNumber, undefined, {
                              numeric: true,
                            })
                          )
                          .map((seat) => (
                            <div
                              key={seat._id}
                              title={`${seat.seatNumber} · ${seat.status}`}
                              className={`h-6 w-6 rounded ${
                                seat.status === 'BOOKED'
                                  ? 'bg-rose-400'
                                  : seat.status === 'RESERVED'
                                    ? 'bg-amber-400'
                                    : 'bg-brand-300'
                              }`}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            <div className="mt-6 flex justify-center gap-4 text-xs text-ink-500">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-brand-300" /> Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-amber-400" /> Reserved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-rose-400" /> Booked
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
