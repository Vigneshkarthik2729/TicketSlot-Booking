const { User, ROLES } = require('../models/User');
const { signToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const { moneyPayload } = require('../utils/money');

const buildAuthPayload = (user) => {
  const token = signToken({ id: user._id, role: user.role });
  return {
    token,
    user: {
      ...user.toSafeObject(),
      wallet: moneyPayload(user.walletBalance),
    },
  };
};

/**
 * Register a new user account (role = user).
 */
const signup = async ({ name, email, password }) => {
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    throw new AppError('Email already registered', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.USER,
    walletBalance: 0,
  });

  return buildAuthPayload(user);
};

/**
 * Login for users or admins — role-gated via `expectedRole`.
 */
const login = async ({ email, password }, expectedRole = null) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (expectedRole && user.role !== expectedRole) {
    throw new AppError(
      expectedRole === ROLES.ADMIN
        ? 'Admin credentials required'
        : 'User credentials required',
      403
    );
  }

  return buildAuthPayload(user);
};

module.exports = { signup, login };
