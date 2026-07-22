const { User, ROLES } = require('../models/User');
const { Event } = require('../models/Event');
const { Booking, BOOKING_STATUS, PAYMENT_STATUS } = require('../models/Booking');
const { WalletTransaction } = require('../models/WalletTransaction');
const { moneyPayload } = require('../utils/money');

const getDashboard = async () => {
  const [totalUsers, totalEvents, totalBookings, revenueAgg] = await Promise.all([
    User.countDocuments({ role: ROLES.USER }),
    Event.countDocuments(),
    Booking.countDocuments({ bookingStatus: BOOKING_STATUS.CONFIRMED }),
    Booking.aggregate([
      {
        $match: {
          bookingStatus: BOOKING_STATUS.CONFIRMED,
          paymentStatus: PAYMENT_STATUS.PAID,
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  const revenuePaise = revenueAgg[0]?.total || 0;

  return {
    totalUsers,
    totalEvents,
    totalBookings,
    revenue: moneyPayload(revenuePaise),
  };
};

const listBookings = async ({ userId, eventId, status, page = 1, limit = 20 } = {}) => {
  const filter = {};
  if (userId) filter.userId = userId;
  if (eventId) filter.eventId = eventId;
  if (status) filter.bookingStatus = status;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('userId', 'name email')
      .populate('eventId', 'title venue eventDate')
      .populate('seatIds', 'seatNumber')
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
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  };
};

const listTransactions = async ({ userId, type, page = 1, limit = 20 } = {}) => {
  const filter = {};
  if (userId) filter.userId = userId;
  if (type) filter.type = type;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    WalletTransaction.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WalletTransaction.countDocuments(filter),
  ]);

  return {
    transactions: items.map((t) => ({
      ...t,
      amount: moneyPayload(t.amount),
      balanceAfter: moneyPayload(t.balanceAfter),
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  };
};

module.exports = {
  getDashboard,
  listBookings,
  listTransactions,
};
