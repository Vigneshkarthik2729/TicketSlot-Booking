import { io } from 'socket.io-client'

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || 'https://ticketslot-backend.onrender.com'

let socket = null

/**
 * Shared Socket.IO client (singleton).
 */
export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}

/**
 * Subscribe to live event list changes.
 * Returns an unsubscribe function.
 */
export function onEventsChanged(handler) {
  const s = getSocket()
  s.on('events:changed', handler)
  return () => {
    s.off('events:changed', handler)
  }
}
