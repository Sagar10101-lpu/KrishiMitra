const path = require('path');
const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;
let dbConnectionInfo = {
  connected: false,
  mode: 'disconnected',
  host: null,
};

async function connectDatabase() {
  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3500,
    });
    dbConnectionInfo = {
      connected: true,
      mode: 'mongodb',
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
    console.log(`[DB] Connected to MongoDB (${mongoose.connection.host}/${mongoose.connection.name})`);
    return dbConnectionInfo;
  } catch (err) {
    if (!env.allowMemoryDbFallback || env.nodeEnv === 'production') {
      console.error('[DB] MongoDB connection failed:', err.message);
      throw err;
    }

    console.warn(`[DB] Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB fallback for development...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: {
        downloadDir: path.resolve(__dirname, '../.mongodb-binaries'),
      },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    dbConnectionInfo = {
      connected: true,
      mode: 'memory-fallback',
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
    console.log('[DB] Connected to in-memory MongoDB fallback');
    return dbConnectionInfo;
  }
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function getDbStatus() {
  return {
    ...dbConnectionInfo,
    readyState: mongoose.connection.readyState,
  };
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDbStatus,
};
