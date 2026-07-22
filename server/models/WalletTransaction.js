const mongoose = require('mongoose');

const TX_TYPE = Object.freeze({
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT',
  REFUND: 'REFUND',
  TRANSFER: 'TRANSFER',
});

const walletTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(TX_TYPE),
      required: true,
    },
    /** Amount in integer paise (always positive). Direction is via `type`. */
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    /** Wallet balance after this ledger entry (paise). */
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    meta: {
      bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
      eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

walletTransactionSchema.index({ userId: 1, createdAt: -1 });

const WalletTransaction = mongoose.model('WalletTransaction', walletTransactionSchema);

module.exports = { WalletTransaction, TX_TYPE };
