const mongoose = require('mongoose');
const { Event } = require('../models/Event');
const { Seat, SEAT_STATUS } = require('../models/Seat');
const { Booking, PAYMENT_STATUS, BOOKING_STATUS } = require('../models/Booking');
const AppError = require('../utils/AppError');
const { moneyPayload } = require('../utils/money');
const walletService = require('./walletService');

/**
 * Confirm booking after seats were reserved.
 *
 * Flow (single MongoDB transaction):
 * 1. Validate reservation ownership + TTL
 * 2. Deduct wallet (atomic balance check)
 * 3. Create booking
 * 4. Mark seats BOOKED
 *
 * Any failure aborts the entire transaction.
 */
const confirmBooking = async ({ userId, eventId, seatIds }) => {
  const uniqueIds = [...new Set(seatIds.map(String))];
  if (uniqueIds.length !== seatIds.length) {
    throw new AppError('Duplicate seatIds in request', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const now = new Date();

    const seats = await Seat.find({
      _id: { $in: uniqueIds },
      eventId,
    }).session(session);

    if (seats.length !== uniqueIds.length) {
      throw new AppError('One or more seats not found for this event', 404);
    }

    // Validate every seat is reserved by this user and not expired
    for (const seat of seats) {
      const valid =
        seat.status === SEAT_STATUS.RESERVED &&
        seat.reservedBy?.toString() === userId.toString() &&
        seat.reservedUntil &&
        seat.reservedUntil > now;

      if (!valid) {
        throw new AppError(
          `Seat ${seat.seatNumber} reservation is invalid or expired. Please reserve again.`,
          409
        );
      }
    }

    const amountPaise = seats.reduce((sum, s) => sum + s.price, 0);

    // Deduct wallet inside the same session (prevents double-spend)
    await walletService.debitWallet({
      userId,
      amountPaise,
      description: `Booking for ${event.title}`,
      meta: { eventId },
      session,
    });

    const [booking] = await Booking.create(
      [
        {
          userId,
          eventId,
          seatIds: uniqueIds,
          amount: amountPaise,
          paymentStatus: PAYMENT_STATUS.PAID,
          bookingStatus: BOOKING_STATUS.CONFIRMED,
        },
      ],
      { session }
    );

    // Mark seats BOOKED — conditional update avoids race with another confirm
    for (const seat of seats) {
      const updated = await Seat.findOneAndUpdate(
        {
          _id: seat._id,
          status: SEAT_STATUS.RESERVED,
          reservedBy: userId,
          reservedUntil: { $gt: now },
        },
        {
          $set: {
            status: SEAT_STATUS.BOOKED,
            reservedBy: userId,
            reservedUntil: null,
          },
        },
        { new: true, session }
      );

      if (!updated) {
        throw new AppError(
          `Seat ${seat.seatNumber} could not be booked (conflict)`,
          409
        );
      }
    }

    // Attach bookingId on the debit ledger row for traceability
    const { WalletTransaction } = require('../models/WalletTransaction');
    await WalletTransaction.findOneAndUpdate(
      {
        userId,
        type: 'DEBIT',
        'meta.eventId': eventId,
        amount: amountPaise,
      },
      { $set: { 'meta.bookingId': booking._id } },
      { sort: { createdAt: -1 }, session }
    );

    await session.commitTransaction();

    return {
      booking: {
        id: booking._id,
        eventId: booking.eventId,
        seatIds: booking.seatIds,
        seats: seats.map((s) => s.seatNumber),
        amount: moneyPayload(booking.amount),
        paymentStatus: booking.paymentStatus,
        bookingStatus: booking.bookingStatus,
        createdAt: booking.createdAt,
      },
      event: {
        id: event._id,
        title: event.title,
        venue: event.venue,
        eventDate: event.eventDate,
      },
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const getUserBookingHistory = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const filter = { userId };

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('eventId', 'title venue eventDate image')
      .populate('seatIds', 'seatNumber price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return {
    bookings: items.map((b) => ({
      ...b,
      amount: moneyPayload(b.amount),
      seatIds: (b.seatIds || []).map((s) => ({
        ...s,
        price: s.price != null ? moneyPayload(s.price) : undefined,
      })),
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  };
};

/**
 * Admin cancel + refund:
 * Cancel booking → credit wallet (REFUND) → seats AVAILABLE
 * Uses conditional update so concurrent refunds cannot double-credit.
 */
const cancelAndRefund = async (bookingId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Atomic CAS: only refund if still CONFIRMED + PAID
    const booking = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        bookingStatus: BOOKING_STATUS.CONFIRMED,
        paymentStatus: PAYMENT_STATUS.PAID,
      },
      {
        $set: {
          bookingStatus: BOOKING_STATUS.CANCELLED,
          paymentStatus: PAYMENT_STATUS.REFUNDED,
        },
      },
      { new: true, session }
    );

    if (!booking) {
      const exists = await Booking.findById(bookingId).session(session);
      if (!exists) throw new AppError('Booking not found', 404);
      if (exists.bookingStatus === BOOKING_STATUS.CANCELLED) {
        throw new AppError('Booking is already cancelled', 409);
      }
      throw new AppError('Only paid confirmed bookings can be refunded', 409);
    }

    await Seat.updateMany(
      { _id: { $in: booking.seatIds } },
      {
        $set: {
          status: SEAT_STATUS.AVAILABLE,
          reservedBy: null,
          reservedUntil: null,
        },
      },
      { session }
    );

    const { user, tx } = await walletService.creditWallet({
      userId: booking.userId,
      amountRupees: booking.amount / 100,
      description: `Refund for booking ${booking._id}`,
      type: require('../models/WalletTransaction').TX_TYPE.REFUND,
      meta: { bookingId: booking._id, eventId: booking.eventId },
      session,
    });

    await session.commitTransaction();

    return {
      booking: {
        id: booking._id,
        bookingStatus: booking.bookingStatus,
        paymentStatus: booking.paymentStatus,
        amount: moneyPayload(booking.amount),
      },
      refund: {
        transactionId: tx._id,
        amount: moneyPayload(tx.amount),
        balanceAfter: moneyPayload(user.walletBalance),
      },
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

module.exports = {
  confirmBooking,
  getUserBookingHistory,
  cancelAndRefund,
};
