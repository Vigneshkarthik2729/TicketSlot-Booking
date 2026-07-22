require('dotenv').config({
  path: require('path').join(__dirname, '.env'),
});

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./socket');
const { startReservationCleanupJob } = require('./jobs/releaseReservations');
const { ensureAdmin } = require('./utils/seedAdmin');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is required');
    }
    if (process.env.JWT_SECRET === 'your_super_secret_key') {
      console.warn('Warning: JWT_SECRET is still the placeholder — change it ASAP');
    }

    if (!process.env.MONGO_URI && process.env.MONGO_MEMORY !== 'true') {
      throw new Error('MONGO_URI is required (or set MONGO_MEMORY=true)');
    }

    await connectDB();
    await ensureAdmin();
    startReservationCleanupJob();

    const server = http.createServer(app);
    initSocket(server);

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
      console.log('Socket.IO ready');
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
