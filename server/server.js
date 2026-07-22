require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { startReservationCleanupJob } = require('./jobs/releaseReservations');
const { ensureAdmin } = require('./utils/seedAdmin');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    await ensureAdmin();
    startReservationCleanupJob();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
