const express = require('express');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const eventRoutes = require('./eventRoutes');
const seatRoutes = require('./seatRoutes');
const walletRoutes = require('./walletRoutes');
const bookingRoutes = require('./bookingRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/events', eventRoutes);
router.use('/seats', seatRoutes);
router.use('/wallet', walletRoutes);
router.use('/bookings', bookingRoutes);

module.exports = router;
