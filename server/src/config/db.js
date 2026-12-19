import mongoose from 'mongoose';
import config from './env.js';

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Called once from server.js before the HTTP server starts listening.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host} / database "${conn.connection.name}"`);
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    console.error('   Things to check:');
    console.error('   1. The password in MONGO_URI (server/.env) is correct and URL-encoded.');
    console.error('   2. Atlas → Network Access allows your IP address (or 0.0.0.0/0 for testing).');
    console.error('   3. Atlas → Database Access: moldify_user exists and can read/write "moldify".');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('✅ MongoDB reconnected'));
};

export default connectDB;
