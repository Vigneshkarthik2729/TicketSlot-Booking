const express = require('express');
const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginRules, adminBookingsFilter, refundRules } = require('../validations');
const { User, ROLES } = require('../models/User');
const { sendSuccess } = require('../utils/response');
const AppError = require('../utils/AppError');

const router = express.Router();

router.post('/login', loginRules, validate, authController.adminLogin);

/**
 * One-time / emergency admin password reset for deploys.
 * POST /api/admin/setup
 * Body: { setupKey, email?, password? }
 * setupKey must equal BOOTSTRAP_SECRET or ADMIN_PASSWORD env.
 */
router.post('/setup', async (req, res, next) => {
  try {
    const setupKey = req.body.setupKey;
    const expected =
      process.env.BOOTSTRAP_SECRET ||
      process.env.ADMIN_PASSWORD ||
      'Admin@123';

    if (!setupKey || setupKey !== expected) {
      throw new AppError('Invalid setup key', 403);
    }

    const email = (req.body.email || process.env.ADMIN_EMAIL || 'admin@tokenbook.com').toLowerCase();
    const password = req.body.password || process.env.ADMIN_PASSWORD || 'Admin@123';

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }

    let admin = await User.findOne({ email }).select('+password');
    if (!admin) {
      admin = await User.findOne({ role: ROLES.ADMIN }).select('+password');
    }

    if (!admin) {
      admin = await User.create({
        name: process.env.ADMIN_NAME || 'System Admin',
        email,
        password,
        role: ROLES.ADMIN,
        walletBalance: 0,
      });
    } else {
      admin.email = email;
      admin.role = ROLES.ADMIN;
      admin.password = password;
      await admin.save();
    }

    return sendSuccess(res, 200, 'Admin ready', {
      email: admin.email,
      role: admin.role,
      id: admin._id,
    });
  } catch (err) {
    next(err);
  }
});

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', adminController.dashboard);
router.get('/bookings', adminBookingsFilter, validate, adminController.listBookings);
router.get('/transactions', adminController.listTransactions);
router.post('/refund/:bookingId', refundRules, validate, adminController.refund);

module.exports = router;
