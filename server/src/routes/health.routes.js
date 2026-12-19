import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

// GET /api/health — quick check that the API (and DB) are alive
router.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'moldify-api',
    database: DB_STATES[mongoose.connection.readyState] || 'unknown',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
