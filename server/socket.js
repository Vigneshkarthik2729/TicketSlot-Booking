let ioInstance = null;

const parseOrigins = () => {
  const raw =
    process.env.CLIENT_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173,*';
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
};

const isAllowedOrigin = (origin, list) => {
  if (!origin) return true;
  if (list.includes('*') || list.includes(origin)) return true;
  try {
    return new URL(origin).hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

/**
 * Attach Socket.IO to the HTTP server.
 */
const initSocket = (httpServer) => {
  const { Server } = require('socket.io');
  const origins = parseOrigins();

  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        callback(null, isAllowedOrigin(origin, origins));
      },
      methods: ['GET', 'POST'],
      credentials: true,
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
