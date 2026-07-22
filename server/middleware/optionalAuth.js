const { verifyToken } = require('../utils/jwt');
const { User } = require('../models/User');

/**
 * Optionally attach req.user when a Bearer token is present.
 * Does not fail if missing/invalid — useful for public + admin dual routes.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      const decoded = verifyToken(header.split(' ')[1]);
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // ignore invalid token on optional auth
  }
  next();
};

module.exports = optionalAuth;
