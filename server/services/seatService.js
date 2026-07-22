const mongoose = require('mongoose');
const { Event } = require('../models/Event');
const { Seat, SEAT_STATUS } = require('../models/Seat');
const AppError = require('../utils/AppError');
const { toPaise, moneyPayload } = require('../utils/money');

const getReservationTtlMs = () => {
  const minutes = Number(process.env.RESERVATION_TTL_MINUTES) || 5;
  return minutes * 60 * 1000;
};

/**
 * Bulk-create seats for an event. Seat prices accepted in rupees → stored as paise.
 */
const bulkCreateSeats = async ({ eventId, seats }) => {
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);

  const docs = seats.map((s) => ({
    eventId,
    seatNumber: String(s.seatNumber).trim().toUpperCase(),
    price: toPaise(s.price),
    status: SEAT_STATUS.AVAILABLE,
  }));

  try {
    const created = await Seat.insertMany(docs, { ordered: false });
    return created;
  } catch (err) {
    if (err.code === 11000 || err.writeErrors) {
      throw new AppError(
        'One or more seat numbers already exist for this event',
        409
      );
    }
    throw err;
  }
};

const getSeatsByEvent = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);

  const seats = await Seat.find({ eventId }).sort({ seatNumber: 1 }).lean();

  return seats.map((seat) => ({
    ...seat,
    price: moneyPayload(seat.price),
  }));
};

/**
 * Reserve seats for 5 minutes.
 * Only AVAILABLE seats (or own still-valid reservation) can be taken.
 * Uses a MongoDB transaction + conditional updates to prevent double reservation.
 */
const reserveSeats = async ({ userId, eventId, seatIds }) => {
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);

  const uniqueIds = [...new Set(seatIds.map(String))];
  if (uniqueIds.length !== seatIds.length) {
    throw new AppError('Duplicate seatIds in request', 400);
  }

  const reservedUntil = new Date(Date.now() + getReservationTtlMs());
  const now = new Date();
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const seats = await Seat.find({
      _id: { $in: uniqueIds },
      eventId,
    }).session(session);

    if (seats.length !== uniqueIds.length) {
      throw new AppError('One or more seats not found for this event', 404);
    }

    const reserved = [];

    for (const seat of seats) {
      // Allow re-reserving own active reservation (extend TTL)
      const isOwnActive =
        seat.status === SEAT_STATUS.RESERVED &&
        seat.reservedBy?.toString() === userId.toString() &&
        seat.reservedUntil &&
        seat.reservedUntil > now;

      const isAvailable = seat.status === SEAT_STATUS.AVAILABLE;

      // Treat expired reservations as available within this transaction
      const isExpiredReservation =
        seat.status === SEAT_STATUS.RESERVED &&
        seat.reservedUntil &&
        seat.reservedUntil <= now;

      if (!isAvailable && !isOwnActive && !isExpiredReservation) {
        throw new AppError(
          `Seat ${seat.seatNumber} is not available`,
          409
        );
      }

      const updated = await Seat.findOneAndUpdate(
        {
          _id: seat._id,
          $or: [
            { status: SEAT_STATUS.AVAILABLE },
            {
              status: SEAT_STATUS.RESERVED,
              reservedUntil: { $lte: now },
            },
            {
              status: SEAT_STATUS.RESERVED,
              reservedBy: userId,
              reservedUntil: { $gt: now },
            },
          ],
        },
        {
          $set: {
            status: SEAT_STATUS.RESERVED,
            reservedBy: userId,
            reservedUntil,
          },
        },
        { new: true, session }
      );

      if (!updated) {
        throw new AppError(
          `Seat ${seat.seatNumber} was just taken by another user`,
          409
        );
      }

      reserved.push(updated);
    }

    await session.commitTransaction();

    const totalPaise = reserved.reduce((sum, s) => sum + s.price, 0);

    return {
      eventId,
      reservedUntil,
      seats: reserved.map((s) => ({
        id: s._id,
        seatNumber: s.seatNumber,
        price: moneyPayload(s.price),
        status: s.status,
        reservedUntil: s.reservedUntil,
      })),
      total: moneyPayload(totalPaise),
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

/**
 * Release seats whose reservation TTL has expired.
 * Called by the cron job every minute.
 */
const releaseExpiredReservations = async () => {
  const now = new Date();
  const result = await Seat.updateMany(
    {
      status: SEAT_STATUS.RESERVED,
      reservedUntil: { $lte: now },
    },
    {
      $set: {
        status: SEAT_STATUS.AVAILABLE,
        reservedBy: null,
        reservedUntil: null,
      },
    }
  );

  return result.modifiedCount || 0;
};

module.exports = {
  bulkCreateSeats,
  getSeatsByEvent,
  reserveSeats,
  releaseExpiredReservations,
  getReservationTtlMs,
};
