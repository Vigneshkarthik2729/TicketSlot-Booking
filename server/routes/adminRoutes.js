const express = require('express');
const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginRules, adminBookingsFilter, refundRules } = require('../validations');

const router = express.Router();

router.post('/login', loginRules, validate, authController.adminLogin);

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', adminController.dashboard);
router.get('/bookings', adminBookingsFilter, validate, adminController.listBookings);
router.get('/transactions', adminController.listTransactions);
router.post('/refund/:bookingId', refundRules, validate, adminController.refund);

module.exports = router;
