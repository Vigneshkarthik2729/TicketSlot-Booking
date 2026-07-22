const mongoose = require('mongoose');

const SEAT_STATUS = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  RESERVED: 'RESERVED',
  BOOKED: 'BOOKED',
});

const seatSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    seatNumber: {
      type: String,
      required: [true, 'Seat number is required'],
      trim: true,
      uppercase: true,
    },
    /** Price in integer paise. */
    price: {
      type: Number,
      required: [true, 'Seat price is required'],
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(SEAT_STATUS),
      default: SEAT_STATUS.AVAILABLE,
      index: true,
    },
    reservedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reservedUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/** One seat number per event. */
seatSchema.index({ eventId: 1, seatNumber: 1 }, { unique: true });

/** Speeds up expired-reservation cleanup job. */
seatSchema.index({ status: 1, reservedUntil: 1 });

const Seat = mongoose.model('Seat', seatSchema);

module.exports = { Seat, SEAT_STATUS };
