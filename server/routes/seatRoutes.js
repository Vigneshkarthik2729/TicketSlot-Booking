const express = require('express');
const seatController = require('../controllers/seatController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  seatsByEventRules,
  bulkSeatsRules,
  reserveSeatsRules,
} = require('../validations');

const router = express.Router();

router.post(
  '/bulk',
  authenticate,
  authorizeAdmin,
  bulkSeatsRules,
  validate,
  seatController.bulkCreate
);

router.post(
  '/reserve',
  authenticate,
  reserveSeatsRules,
  validate,
  seatController.reserve
);

router.get(
  '/:eventId',
  seatsByEventRules,
  validate,
  seatController.getSeats
);

module.exports = router;
