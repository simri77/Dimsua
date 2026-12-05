import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { authenticateAdmin, requirePasswordChanged } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';
import authRoutes from './auth.routes.js';
import statsRoutes from './stats.routes.js';
import auditRoutes from './audit.routes.js';

const router = Router();

router.get('/health', (_req, res) => sendSuccess(res, {
  service: 'her-voice-admin-api',
  database: getDatabaseStatus(),
  timestamp: new Date().toISOString(),
}));
router.use('/auth', authRoutes);
router.use(authenticateAdmin, requirePasswordChanged);
router.use('/stats', statsRoutes);
router.use('/audit-logs', auditRoutes);

export default router;
