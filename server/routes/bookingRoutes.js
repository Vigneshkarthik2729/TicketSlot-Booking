const express = require('express');
const bookingController = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { confirmBookingRules } = require('../validations');

const router = express.Router();

router.use(authenticate);

router.post(
  '/confirm',
  confirmBookingRules,
  validate,
  bookingController.confirm
);
router.get('/history', bookingController.history);

module.exports = router;
