const cron = require('node-cron');
const seatService = require('../services/seatService');

/**
 * Every minute: release seats whose reservedUntil has passed.
 * RESERVED → AVAILABLE, clear reservedBy / reservedUntil.
 */
const startReservationCleanupJob = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const released = await seatService.releaseExpiredReservations();
      if (released > 0) {
        console.log(`[job] Released ${released} expired seat reservation(s)`);
      }
    } catch (err) {
      console.error('[job] Reservation cleanup failed:', err.message);
    }
  });

  console.log('[job] Seat reservation cleanup scheduled (every 1 minute)');
};

module.exports = { startReservationCleanupJob };
