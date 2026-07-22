const bookingService = require('../services/bookingService');
const { sendSuccess } = require('../utils/response');

const confirm = async (req, res, next) => {
  try {
    const data = await bookingService.confirmBooking({
      userId: req.user._id,
      eventId: req.body.eventId,
      seatIds: req.body.seatIds,
    });
    return sendSuccess(res, 201, 'Booking successful', data);
  } catch (err) {
    next(err);
  }
};

const history = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const data = await bookingService.getUserBookingHistory(req.user._id, {
      page,
      limit,
    });
    return sendSuccess(res, 200, 'Booking history fetched', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { confirm, history };
