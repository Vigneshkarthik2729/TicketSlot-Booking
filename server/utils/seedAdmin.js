const { User, ROLES } = require('../models/User');

/**
 * Bootstrap a default admin if none exists.
 * Set ADMIN_EMAIL / ADMIN_PASSWORD in .env (optional).
 */
const ensureAdmin = async () => {
  const existing = await User.findOne({ role: ROLES.ADMIN });
  if (existing) {
    console.log(`Admin ready: ${existing.email}`);
    return existing;
  }

  const email = process.env.ADMIN_EMAIL || 'admin@tokenbook.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_NAME || 'System Admin';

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
