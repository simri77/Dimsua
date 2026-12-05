import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/login', loginLimiter, validate({ body: authController.loginSchema }), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticateAdmin, authController.me);
router.post('/change-password', authenticateAdmin, validate({ body: authController.changePasswordSchema }), authController.changePassword);

export default router;
