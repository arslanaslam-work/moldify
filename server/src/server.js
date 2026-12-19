// Entry point: connect to the database, then start listening.
import dns from 'node:dns';
import config from './config/env.js';
import connectDB from './config/db.js';
import app from './app.js';

const start = async () => {
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(`🚀 Moldify API running on http://localhost:${config.port} (${config.env})`);
  });

  // Crash safety: log and shut down cleanly on unexpected errors
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
    server.close(() => process.exit(1));
  });
};
dns.setServers(['8.8.8.8', '8.8.4.4']);
start();
