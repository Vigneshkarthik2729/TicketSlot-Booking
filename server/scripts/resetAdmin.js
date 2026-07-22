/**
 * Reset admin password from env.
 * Usage (from /server): node scripts/resetAdmin.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const { ensureAdmin } = require('../utils/seedAdmin');

(async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI missing');
    await mongoose.connect(process.env.MONGO_URI);
    const admin = await ensureAdmin();
    console.log('OK — admin login:');
    console.log('  email   :', admin.email);
    console.log('  password:', process.env.ADMIN_PASSWORD || 'Admin@123');
    await mongoose.disconnect();
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
})();
