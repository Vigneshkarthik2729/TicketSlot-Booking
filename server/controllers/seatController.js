const seatService = require('../services/seatService');
const { sendSuccess } = require('../utils/response');

const getSeats = async (req, res, next) => {
  try {
    const data = await seatService.getSeatsByEvent(req.params.eventId);
    return sendSuccess(res, 200, 'Seats fetched', data);
  } catch (err) {
    next(err);
  }
};

const bulkCreate = async (req, res, next) => {
  try {
    const data = await seatService.bulkCreateSeats(req.body);
    return sendSuccess(res, 201, 'Seats created', {
      count: data.length,
      seats: data,
    });
  } catch (err) {
    next(err);
  }
};

const reserve = async (req, res, next) => {
  try {
    const data = await seatService.reserveSeats({
      userId: req.user._id,
      eventId: req.body.eventId,
      seatIds: req.body.seatIds,
    });
    const minutes = Number(process.env.RESERVATION_TTL_MINUTES) || 5;
    return sendSuccess(
      res,
      200,
      `Seats reserved for ${minutes} minute${minutes === 1 ? '' : 's'}`,
      data
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { getSeats, bulkCreate, reserve };
