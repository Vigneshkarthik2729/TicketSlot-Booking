require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./socket');
const { startReservationCleanupJob } = require('./jobs/releaseReservations');
const { ensureAdmin } = require('./utils/seedAdmin');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_super_secret_key') {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('Set a strong JWT_SECRET in production');
      }
      console.warn('Warning: using a weak/default JWT_SECRET — change it before production');
    }

    await connectDB();
    await ensureAdmin();
    startReservationCleanupJob();

    const server = http.createServer(app);
    initSocket(server);

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
      console.log('Socket.IO ready');
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
