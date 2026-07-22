import { api } from './client'

export const authApi = {
  signup: (payload) =>
    api('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogin: (payload) =>
    api('/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
}

export const eventsApi = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return api(`/events${q ? `?${q}` : ''}`)
  },
  get: (id) => api(`/events/${id}`),
  create: (payload) =>
    api('/events', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    api(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => api(`/events/${id}`, { method: 'DELETE' }),
}

export const seatsApi = {
  byEvent: (eventId) => api(`/seats/${eventId}`),
  bulkCreate: (payload) =>
    api('/seats/bulk', { method: 'POST', body: JSON.stringify(payload) }),
  reserve: (payload) =>
    api('/seats/reserve', { method: 'POST', body: JSON.stringify(payload) }),
}

export const walletApi = {
  get: () => api('/wallet'),
  add: (amount, description) =>
    api('/wallet/add', {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    }),
  history: (page = 1, limit = 20) =>
    api(`/wallet/history?page=${page}&limit=${limit}`),
}

export const bookingsApi = {
  confirm: (payload) =>
    api('/bookings/confirm', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  history: (page = 1, limit = 20) =>
    api(`/bookings/history?page=${page}&limit=${limit}`),
}

export const adminApi = {
  dashboard: () => api('/admin/dashboard'),
  bookings: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v != null && v !== '')
      )
    ).toString()
    return api(`/admin/bookings${q ? `?${q}` : ''}`)
  },
  transactions: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v != null && v !== '')
      )
    ).toString()
    return api(`/admin/transactions${q ? `?${q}` : ''}`)
  },
  refund: (bookingId) =>
    api(`/admin/refund/${bookingId}`, { method: 'POST' }),
}
