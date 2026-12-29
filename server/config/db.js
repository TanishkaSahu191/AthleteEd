const mongoose = require('mongoose');

let isConnected = false;
let listenersBound = false;

const isProduction = () => process.env.NODE_ENV === 'production';
const isJsonFallbackAllowed = () => !isProduction();

function bindConnectionListeners() {
  if (listenersBound) return;
  listenersBound = true;

  mongoose.connection.on('connected', () => {
    isConnected = true;
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error('[MongoDB] Connection error:', err.message);
  });
}

bindConnectionListeners();

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    const message = 'MONGODB_URI environment variable is not set.';
    if (isProduction()) {
      console.error(`[Fatal] ${message} Exiting because NODE_ENV=production requires MongoDB.`);
      process.exit(1);
    }
    console.warn(`[Warning] ${message} Running with development JSON-file fallback.`);
    isConnected = false;
    return false;
  }

  bindConnectionListeners();

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: Number(process.env.MONGODB_CONNECT_TIMEOUT_MS) || 5000,
      maxPoolSize: 10,
      minPoolSize: 1,
      socketTimeoutMS: 45000,
    });
    isConnected = mongoose.connection.readyState === 1;
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return isConnected;
  } catch (error) {
    isConnected = false;
    if (isProduction()) {
      console.error(`[Fatal] MongoDB connection failed in production (${error.message}). Exiting.`);
      process.exit(1);
    }
    console.warn(`[Warning] MongoDB connection unavailable (${error.message}). Running with development JSON-file fallback.`);
    return false;
  }
};

const getDBStatus = () => isConnected && mongoose.connection.readyState === 1;

module.exports = {
  connectDB,
  getDBStatus,
  isProduction,
  isJsonFallbackAllowed,
};
