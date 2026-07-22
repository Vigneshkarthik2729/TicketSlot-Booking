const mongoose = require('mongoose');
const { User } = require('../models/User');
const { WalletTransaction, TX_TYPE } = require('../models/WalletTransaction');
const AppError = require('../utils/AppError');
const { toPaise, moneyPayload } = require('../utils/money');

/**
 * Credit wallet (add money). Creates a CREDIT ledger entry.
 * Uses a transaction when a session is provided; otherwise opens its own.
 */
const creditWallet = async ({
  userId,
  amountRupees,
  description,
  type = TX_TYPE.CREDIT,
  meta = {},
  session: externalSession = null,
}) => {
  const amountPaise = toPaise(amountRupees);

  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new AppError('Amount must be a positive value', 400);
  }

  const run = async (session) => {
    const user = await User.findById(userId).session(session);
    if (!user) throw new AppError('User not found', 404);

    user.walletBalance += amountPaise;
    await user.save({ session });

    const [tx] = await WalletTransaction.create(
      [
        {
          userId,
          type,
          amount: amountPaise,
          description,
          balanceAfter: user.walletBalance,
          meta,
        },
      ],
      { session }
    );

    return { user, tx };
  };

  if (externalSession) {
    return run(externalSession);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const result = await run(session);
    await session.commitTransaction();
    return result;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

/**
 * Debit wallet. Fails with 409 if balance would go negative.
 * Atomic conditional update prevents double-spend races.
 */
const debitWallet = async ({
  userId,
  amountPaise,
  description,
  meta = {},
  session: externalSession = null,
}) => {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new AppError('Debit amount must be a positive integer (paise)', 400);
  }

  const run = async (session) => {
    // Atomic: only update if balance >= amount (no negative balance)
    const user = await User.findOneAndUpdate(
      { _id: userId, walletBalance: { $gte: amountPaise } },
      { $inc: { walletBalance: -amountPaise } },
      { new: true, session }
    );

    if (!user) {
      const exists = await User.findById(userId).session(session);
      if (!exists) throw new AppError('User not found', 404);
      throw new AppError('Insufficient wallet balance', 409);
    }

    const [tx] = await WalletTransaction.create(
      [
        {
          userId,
          type: TX_TYPE.DEBIT,
          amount: amountPaise,
          description,
          balanceAfter: user.walletBalance,
          meta,
        },
      ],
      { session }
    );

    return { user, tx };
  };

  if (externalSession) {
    return run(externalSession);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const result = await run(session);
    await session.commitTransaction();
    return result;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const getBalance = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  return {
    userId: user._id,
    ...moneyPayload(user.walletBalance),
  };
};

const getHistory = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    WalletTransaction.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WalletTransaction.countDocuments({ userId }),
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
  creditWallet,
  debitWallet,
  getBalance,
  getHistory,
};
