import { useEffect, useState } from 'react'
import { eventsApi } from '../../api'
import { StatusBadge } from '../../components/common/StatusBadge'
import { onEventsChanged } from '../../socket'

const emptyForm = {
  title: '',
  description: '',
  venue: '',
  eventDate: '',
  image: '',
  status: 'PUBLISHED',
}

function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EventManagement() {
  const [events, setEvents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const { data } = await eventsApi.list({ all: 'true' })
      setEvents(data || [])
    } catch (err) {
      setError(err.message || 'Failed to load events')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    return onEventsChanged(() => {
      load({ silent: true })
    })
  }, [])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEdit = (event) => {
    setEditingId(event._id)
    setForm({
      title: event.title || '',
      description: event.description || '',
      venue: event.venue || '',
      eventDate: toLocalInput(event.eventDate),
      image: event.image || '',
      status: event.status || 'PUBLISHED',
    })
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      ...form,
      eventDate: new Date(form.eventDate).toISOString(),
    }
    try {
      if (editingId) {
        await eventsApi.update(editingId, payload)
      } else {
        await eventsApi.create(payload)
      }
      closeForm()
      await load({ silent: true })
    } catch (err) {
      setError(err.message || 'Failed to save event')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return
    try {
      await eventsApi.remove(id)
      await load({ silent: true })
    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Event management</h1>
          <p className="mt-1 text-sm text-ink-500">Create, edit, and remove events.</p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? closeForm() : openCreate())}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          {showForm ? 'Cancel' : 'Add event'}
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid gap-4 rounded-2xl border border-ink-200 bg-white p-6 sm:grid-cols-2"
        >
          <p className="sm:col-span-2 text-sm font-medium text-ink-700">
            {editingId ? 'Edit event' : 'New event'}
          </p>
          {[
            { key: 'title', label: 'Title', type: 'text' },
            { key: 'venue', label: 'Venue', type: 'text' },
            { key: 'eventDate', label: 'Date & time', type: 'datetime-local' },
            { key: 'image', label: 'Image URL', type: 'url' },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-medium text-ink-600">
                {field.label}
              </label>
              <input
                type={field.type}
                required={field.key !== 'image'}
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-600">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              {['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId ? 'Update event' : 'Save event'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-ink-400">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {events.map((event) => (
                  <tr key={event._id} className="hover:bg-ink-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink-900">{event.title}</p>
                      <p className="text-xs text-ink-400">{event.venue}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-600">
                      {new Date(event.eventDate).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={event.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(event)}
                          className="text-sm font-medium text-brand-700 hover:text-brand-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(event._id)}
                          className="text-sm font-medium text-rose-600 hover:text-rose-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {events.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-ink-400">
                      No events yet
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
