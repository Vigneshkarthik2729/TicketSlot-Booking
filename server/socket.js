let ioInstance = null;

/**
 * Attach Socket.IO to the HTTP server.
 */
const initSocket = (httpServer) => {
  const { Server } = require('socket.io');

  const origins = (
    process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  ioInstance = new Server(httpServer, {
    cors: {
      origin: origins,
      methods: ['GET', 'POST'],
    },
  });

  ioInstance.on('connection', (socket) => {
    console.log(`[socket] client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[socket] client disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
};

const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.IO not initialized. Call initSocket first.');
  }
  return ioInstance;
};

/**
 * Broadcast event list changes to all connected clients.
 * action: created | updated | deleted
 */
const emitEventChange = (action, event = null) => {
  if (!ioInstance) return;
  ioInstance.emit('events:changed', {
    action,
    event,
    at: new Date().toISOString(),
  });
};

module.exports = {
  initSocket,
  getIO,
  emitEventChange,
};
