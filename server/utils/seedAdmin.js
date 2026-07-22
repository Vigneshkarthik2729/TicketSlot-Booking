const { User, ROLES } = require('../models/User');

/**
 * Bootstrap a default admin if none exists.
 * Requires ADMIN_EMAIL + ADMIN_PASSWORD in production.
 */
const ensureAdmin = async () => {
  const existing = await User.findOne({ role: ROLES.ADMIN });
  if (existing) {
    console.log(`Admin ready: ${existing.email}`);
    return existing;
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'System Admin';

  if (!email || !password) {
    throw new Error(
      'No admin user found. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one.'
    );
  }

  if (password.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters');
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: ROLES.ADMIN,
    walletBalance: 0,
  });

  console.log(`Default admin created: ${email}`);
  return admin;
};

module.exports = { ensureAdmin };
