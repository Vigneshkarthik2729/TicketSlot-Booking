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
    return sendSuccess(res, 200, 'Seats reserved for 5 minutes', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSeats, bulkCreate, reserve };
