import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { eventsApi } from '../../api'
import { onEventsChanged } from '../../socket'

export default function EventListing() {
  const [events, setEvents] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [liveNote, setLiveNote] = useState('')

  const loadEvents = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const { data } = await eventsApi.list()
      setEvents(data || [])
    } catch (err) {
      setError(err.message || 'Failed to load events')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  // Live updates when admin creates / updates / deletes an event
  useEffect(() => {
    const unsubscribe = onEventsChanged(({ action, event }) => {
      if (action === 'created' && event?.status === 'PUBLISHED') {
        setEvents((prev) => {
          if (prev.some((e) => e._id === event._id)) return prev
          return [...prev, event].sort(
            (a, b) => new Date(a.eventDate) - new Date(b.eventDate)
          )
        })
        setLiveNote(`New event: ${event.title}`)
      } else if (action === 'updated' && event) {
        setEvents((prev) => {
          const without = prev.filter((e) => e._id !== event._id)
          if (event.status !== 'PUBLISHED') return without
          return [...without, event].sort(
            (a, b) => new Date(a.eventDate) - new Date(b.eventDate)
          )
        })
        setLiveNote(`Event updated: ${event.title}`)
      } else if (action === 'deleted') {
        const id = event?._id
        if (id) {
          setEvents((prev) => prev.filter((e) => e._id !== id))
          setLiveNote('An event was removed')
        } else {
          loadEvents({ silent: true })
        }
      } else {
        loadEvents({ silent: true })
      }

      window.setTimeout(() => setLiveNote(''), 3500)
    })

    return unsubscribe
  }, [loadEvents])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    if (!q) return events
    return events.filter(
      (event) =>
        event.title?.toLowerCase().includes(q) ||
        event.venue?.toLowerCase().includes(q) ||
        event.description?.toLowerCase().includes(q)
    )
  }, [events, query])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink-900">Upcoming events</h1>
          <p className="mt-1 text-sm text-ink-500">
            Pick a show and reserve your seats.
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events, venue…"
          className="w-full rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:w-64"
        />
      </div>

      {liveNote && (
        <p className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-800">
          Live update — {liveNote}
        </p>
      )}

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-ink-400">Loading events…</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {filtered.map((event) => (
            <article
              key={event._id}
              className="group overflow-hidden rounded-2xl border border-ink-200 bg-white transition hover:border-ink-300"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-ink-200">
                {event.image ? (
                  <img
                    src={event.image}
                    alt={event.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-ink-900 text-ink-400">
                    {event.title}
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-xs font-medium text-ink-800">
                  {event.status}
                </span>
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-ink-900">
                  {event.title}
                </h2>
                <p className="mt-1 text-sm text-ink-500">{event.venue}</p>
                <p className="mt-2 line-clamp-2 text-sm text-ink-500">
                  {event.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-ink-800">
                    {new Date(event.eventDate).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <Link
                    to={`/events/${event._id}/seats`}
                    className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Select seats
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-ink-500">
          No events found. Ask an admin to create one.
        </p>
      )}
    </div>
  )
}
