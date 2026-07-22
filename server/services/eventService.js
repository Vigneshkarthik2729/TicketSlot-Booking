const { Event, EVENT_STATUS } = require('../models/Event');
const { Seat } = require('../models/Seat');
const AppError = require('../utils/AppError');

const createEvent = async (payload) => {
  const event = await Event.create(payload);
  return event;
};

const updateEvent = async (id, payload) => {
  const event = await Event.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

const deleteEvent = async (id) => {
  const event = await Event.findById(id);
  if (!event) throw new AppError('Event not found', 404);

  const bookedOrReserved = await Seat.countDocuments({
    eventId: id,
    status: { $in: ['BOOKED', 'RESERVED'] },
  });

  if (bookedOrReserved > 0) {
    throw new AppError(
      'Cannot delete event with reserved or booked seats. Cancel bookings first.',
      409
    );
  }

  await Seat.deleteMany({ eventId: id });
  await event.deleteOne();
  return event;
};

const listEvents = async ({ status } = {}) => {
  const filter = {};
  if (status) {
    filter.status = status;
  } else {
    // Public listing defaults to published
    filter.status = EVENT_STATUS.PUBLISHED;
  }

  return Event.find(filter).sort({ eventDate: 1 }).lean();
};

const getEventById = async (id) => {
  const event = await Event.findById(id).lean();
  if (!event) throw new AppError('Event not found', 404);
  return event;
};

/** Admin list — all statuses. */
const listAllEvents = async () => {
  return Event.find().sort({ eventDate: 1 }).lean();
};

module.exports = {
  createEvent,
  updateEvent,
  deleteEvent,
  listEvents,
  getEventById,
  listAllEvents,
};
