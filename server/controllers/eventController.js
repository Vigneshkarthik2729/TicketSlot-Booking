const eventService = require('../services/eventService');
const { sendSuccess } = require('../utils/response');

const listEvents = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const data = isAdmin && req.query.all === 'true'
      ? await eventService.listAllEvents()
      : await eventService.listEvents({ status: req.query.status });
    return sendSuccess(res, 200, 'Events fetched', data);
  } catch (err) {
    next(err);
  }
};

const getEvent = async (req, res, next) => {
  try {
    const data = await eventService.getEventById(req.params.id);
    return sendSuccess(res, 200, 'Event details fetched', data);
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const data = await eventService.createEvent(req.body);
    return sendSuccess(res, 201, 'Event created', data);
  } catch (err) {
    next(err);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const data = await eventService.updateEvent(req.params.id, req.body);
    return sendSuccess(res, 200, 'Event updated', data);
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    await eventService.deleteEvent(req.params.id);
    return sendSuccess(res, 200, 'Event deleted', null);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
};
