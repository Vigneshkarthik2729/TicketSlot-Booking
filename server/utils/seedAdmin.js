/**
 * Sync admin password from env on every boot (dev/deploy convenience).
 * Creates admin if missing; updates password/role if ADMIN_PASSWORD is set.
 */
const ensureAdmin = async () => {
  const { User, ROLES } = require('../models/User');

  const email = (process.env.ADMIN_EMAIL || 'admin@tokenbook.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_NAME || 'System Admin';

  if (password.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters');
  }

  let admin = await User.findOne({ email }).select('+password');

  if (!admin) {
    // Prefer any existing admin email if present
    const existingAdmin = await User.findOne({ role: ROLES.ADMIN }).select('+password');
    if (existingAdmin) {
      existingAdmin.password = password;
      existingAdmin.role = ROLES.ADMIN;
      await existingAdmin.save();
      console.log(`Admin password synced: ${existingAdmin.email}`);
      return existingAdmin;
    }

    admin = await User.create({
      name,
      email,
      password,
      role: ROLES.ADMIN,
      walletBalance: 0,
    });
    console.log(`Default admin created: ${email}`);
    return admin;
  }

  // Keep env password in sync so Render/local always match ADMIN_PASSWORD
  admin.role = ROLES.ADMIN;
  admin.password = password;
  if (name) admin.name = name;
  await admin.save();
  console.log(`Admin ready: ${admin.email}`);
  return admin;
};

module.exports = { ensureAdmin };
