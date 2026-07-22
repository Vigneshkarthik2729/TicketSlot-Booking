const { verifyToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const { User, ROLES } = require('../models/User');

/**
 * Require a valid Bearer JWT and attach `req.user`.
 */
const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Provide a Bearer token.', 401);
    }

    const token = header.split(' ')[1];
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch {
      throw new AppError('Invalid or expired token.', 401);
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      throw new AppError(
        'Session expired or user no longer exists. Please log in again.',
        401
      );
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Restrict route to admin role.
 * Must run after `authenticate`.
 */
const authorizeAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return next(new AppError('Admin access required.', 403));
  }
  next();
};

module.exports = { authenticate, authorizeAdmin, ROLES };
