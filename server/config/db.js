const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Atlas / replica-set deployments are required for multi-document transactions.
 *
 * Set MONGO_MEMORY=true in .env to use an embedded replica-set (local/dev)
 * when Atlas credentials are unavailable.
 */
const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  if (String(process.env.MONGO_MEMORY).toLowerCase() === 'true') {
    const { MongoMemoryReplSet } = require('mongodb-memory-server');
    const replSet = await MongoMemoryReplSet.create({
      replSet: { count: 1, storageEngine: 'wiredTiger' },
    });
    uri = replSet.getUri('ticket_booking_db');
    global.__MONGO_MEMORY_REPLSET__ = replSet;
    console.log('Using in-memory MongoDB (MONGO_MEMORY=true) — data will NOT appear in Atlas');
  } else {
    console.log('Connecting to MongoDB Atlas…');
  }

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri);
    console.log(
      `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
    );
    return conn;
  } catch (err) {
    if (err.message && /bad auth|Authentication failed/i.test(err.message)) {
      throw new Error(
        'MongoDB authentication failed. Check username/password in MONGO_URI, ' +
          'or set MONGO_MEMORY=true in .env for local development.'
      );
    }
    throw err;
  }
};

module.exports = connectDB;
