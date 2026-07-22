const eventService = require('../services/eventService');
const { sendSuccess } = require('../utils/response');
const { emitEventChange } = require('../socket');
const { EVENT_STATUS } = require('../models/Event');
const AppError = require('../utils/AppError');

const listEvents = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';

    // Admins may request the full catalog
    if (isAdmin && req.query.all === 'true') {
      const data = await eventService.listAllEvents();
      return sendSuccess(res, 200, 'Events fetched', data);
    }

    // Non-admins can only ever see PUBLISHED events (ignore status query)
    if (!isAdmin) {
      const data = await eventService.listEvents({
        status: EVENT_STATUS.PUBLISHED,
      });
      return sendSuccess(res, 200, 'Events fetched', data);
    }

    // Admin without all=true may filter by status
    const data = await eventService.listEvents({ status: req.query.status });
    return sendSuccess(res, 200, 'Events fetched', data);
  } catch (err) {
    next(err);
  }
};

const getEvent = async (req, res, next) => {
  try {
    const data = await eventService.getEventById(req.params.id);
    const isAdmin = req.user?.role === 'admin';

    // Hide non-published events from the public
    if (!isAdmin && data.status !== EVENT_STATUS.PUBLISHED) {
      throw new AppError('Event not found', 404);
    }

    return sendSuccess(res, 200, 'Event details fetched', data);
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const data = await eventService.createEvent(req.body);
    const payload = data.toObject ? data.toObject() : data;
    emitEventChange('created', payload);
    return sendSuccess(res, 201, 'Event created', data);
  } catch (err) {
    next(err);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const data = await eventService.updateEvent(req.params.id, req.body);
    const payload = data.toObject ? data.toObject() : data;
    emitEventChange('updated', payload);
    return sendSuccess(res, 200, 'Event updated', data);
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const deleted = await eventService.deleteEvent(req.params.id);
    const payload = deleted?.toObject ? deleted.toObject() : deleted;
    emitEventChange('deleted', payload);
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
