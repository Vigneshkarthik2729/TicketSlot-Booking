const walletService = require('../services/walletService');
const { sendSuccess } = require('../utils/response');

const addMoney = async (req, res, next) => {
  try {
    const { user, tx } = await walletService.creditWallet({
      userId: req.user._id,
      amountRupees: req.body.amount,
      description: req.body.description || 'Wallet top-up',
    });

    return sendSuccess(res, 200, 'Money added successfully', {
      balance: {
        paise: user.walletBalance,
        rupees: Number((user.walletBalance / 100).toFixed(2)),
      },
      transaction: {
        id: tx._id,
        type: tx.type,
        amount: {
          paise: tx.amount,
          rupees: Number((tx.amount / 100).toFixed(2)),
        },
        balanceAfter: {
          paise: tx.balanceAfter,
          rupees: Number((tx.balanceAfter / 100).toFixed(2)),
        },
        createdAt: tx.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getWallet = async (req, res, next) => {
  try {
    const data = await walletService.getBalance(req.user._id);
    return sendSuccess(res, 200, 'Wallet balance fetched', data);
  } catch (err) {
    next(err);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const data = await walletService.getHistory(req.user._id, { page, limit });
    return sendSuccess(res, 200, 'Wallet history fetched', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { addMoney, getWallet, getHistory };
