const adminService = require('../services/adminService');
const bookingService = require('../services/bookingService');
const { sendSuccess } = require('../utils/response');

const dashboard = async (req, res, next) => {
  try {
    const data = await adminService.getDashboard();
    return sendSuccess(res, 200, 'Dashboard summary fetched', data);
  } catch (err) {
    next(err);
  }
};

const listBookings = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const data = await adminService.listBookings({
      userId: req.query.userId,
      eventId: req.query.eventId,
      status: req.query.status,
      page,
      limit,
    });
    return sendSuccess(res, 200, 'Bookings fetched', data);
  } catch (err) {
    next(err);
  }
};

const listTransactions = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const data = await adminService.listTransactions({
      userId: req.query.userId,
      type: req.query.type,
      page,
      limit,
    });
    return sendSuccess(res, 200, 'Transactions fetched', data);
  } catch (err) {
    next(err);
  }
};

const refund = async (req, res, next) => {
  try {
    const data = await bookingService.cancelAndRefund(req.params.bookingId);
    return sendSuccess(res, 200, 'Booking cancelled and wallet refunded', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { dashboard, listBookings, listTransactions, refund };
