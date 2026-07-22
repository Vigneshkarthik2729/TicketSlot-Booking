require('dotenv').config({ override: true });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

(async () => {
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const email = (process.env.ADMIN_EMAIL || 'admin@tokenbook.com').toLowerCase();
  const hash = await bcrypt.hash(password, 12);

  await mongoose.connect(process.env.MONGO_URI);
  const hostUri = process.env.MONGO_URI;
  const dbs = (await mongoose.connection.db.admin().listDatabases()).databases
    .map((d) => d.name)
    .filter((n) => !['admin', 'local', 'config'].includes(n));
  console.log('databases:', dbs.join(', '));
  await mongoose.disconnect();

  for (const dbName of dbs) {
    const uri = hostUri.replace(/\/([^/?]+)(\?)/, `/${dbName}$2`);
    const conn = await mongoose.createConnection(uri).asPromise();
    const users = conn.collection('users');
    const admins = await users.find({ role: 'admin' }).toArray();
    console.log(`\n[${dbName}] admins=${admins.length}`, admins.map((a) => a.email));

    if (admins.length === 0) {
      await users.insertOne({
        name: 'System Admin',
        email,
        password: hash,
        role: 'admin',
        walletBalance: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log(`  inserted ${email}`);
    } else {
      for (const a of admins) {
        await users.updateOne(
          { _id: a._id },
          {
            $set: {
              password: hash,
              role: 'admin',
              email: (a.email || email).toLowerCase(),
              updatedAt: new Date(),
            },
          }
        );
        console.log(`  reset ${a.email}`);
      }
    }
    await conn.close();
  }

  const res = await fetch('https://ticketslot-backend.onrender.com/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  console.log('\nRender login:', await res.json());
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
