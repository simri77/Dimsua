import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import organizationRoutes from './organization.routes.js';
import questionRoutes from './question.routes.js';
import requestRoutes from './request.routes.js';
import storyRoutes from './story.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    service: 'her-voice-api',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/organizations', organizationRoutes);
router.use('/requests', requestRoutes);
router.use('/stories', storyRoutes);
router.use('/questions', questionRoutes);
router.use('/admin', adminRoutes);

export default router;
