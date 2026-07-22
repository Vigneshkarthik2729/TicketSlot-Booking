const express = require('express');
const eventController = require('../controllers/eventController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const validate = require('../middleware/validate');
const {
  eventCreateRules,
  eventUpdateRules,
  eventIdParam,
} = require('../validations');

const router = express.Router();

router.get('/', optionalAuth, eventController.listEvents);
router.get('/:id', optionalAuth, eventIdParam, validate, eventController.getEvent);

router.post(
  '/',
  authenticate,
  authorizeAdmin,
  eventCreateRules,
  validate,
  eventController.createEvent
);
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  eventUpdateRules,
  validate,
  eventController.updateEvent
);
router.delete(
  '/:id',
  authenticate,
  authorizeAdmin,
  eventIdParam,
  validate,
  eventController.deleteEvent
);

module.exports = router;
