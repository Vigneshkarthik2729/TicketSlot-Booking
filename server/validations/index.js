const { body, param, query } = require('express-validator');

const signupRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const addMoneyRules = [
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number (rupees)'),
];

const eventCreateRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('eventDate').isISO8601().withMessage('Valid eventDate (ISO) is required'),
  body('image').optional().isString(),
  body('status').optional().isIn(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED']),
];

const eventUpdateRules = [
  param('id').isMongoId().withMessage('Valid event id is required'),
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('venue').optional().trim().notEmpty(),
  body('eventDate').optional().isISO8601(),
  body('image').optional().isString(),
  body('status').optional().isIn(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED']),
];

const eventIdParam = [param('id').isMongoId().withMessage('Valid event id is required')];

const seatsByEventRules = [
  param('eventId').isMongoId().withMessage('Valid eventId is required'),
];

const bulkSeatsRules = [
  body('eventId').isMongoId().withMessage('Valid eventId is required'),
  body('seats')
    .isArray({ min: 1 })
    .withMessage('seats must be a non-empty array'),
  body('seats.*.seatNumber').trim().notEmpty().withMessage('seatNumber is required'),
  body('seats.*.price')
    .isFloat({ gt: 0 })
    .withMessage('Each seat price must be a positive number (rupees)'),
];

const reserveSeatsRules = [
  body('eventId').isMongoId().withMessage('Valid eventId is required'),
  body('seatIds')
    .isArray({ min: 1 })
    .withMessage('seatIds must be a non-empty array'),
  body('seatIds.*').isMongoId().withMessage('Each seatId must be a valid id'),
];

const confirmBookingRules = [
  body('eventId').isMongoId().withMessage('Valid eventId is required'),
  body('seatIds')
    .isArray({ min: 1 })
    .withMessage('seatIds must be a non-empty array'),
  body('seatIds.*').isMongoId().withMessage('Each seatId must be a valid id'),
];

const adminBookingsFilter = [
  query('userId').optional().isMongoId(),
  query('eventId').optional().isMongoId(),
  query('status').optional().isIn(['CONFIRMED', 'CANCELLED', 'PENDING']),
];

const refundRules = [
  param('bookingId').isMongoId().withMessage('Valid bookingId is required'),
];

module.exports = {
  signupRules,
  loginRules,
  addMoneyRules,
  eventCreateRules,
  eventUpdateRules,
  eventIdParam,
  seatsByEventRules,
  bulkSeatsRules,
  reserveSeatsRules,
  confirmBookingRules,
  adminBookingsFilter,
  refundRules,
};
