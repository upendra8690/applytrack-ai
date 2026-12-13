import { Router } from 'express';
import { isDatabaseConnected } from '../config/db.js';

const router = Router();

// Mounted before the database check, so it still answers when MongoDB is down.
// It returns 503 in that case, which lets Render and monitoring tools see the problem.
router.get('/health', (req, res) => {
  const databaseUp = isDatabaseConnected();
  res.status(databaseUp ? 200 : 503).json({
    status: databaseUp ? 'ok' : 'degraded',
    database: databaseUp ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

export default router;
