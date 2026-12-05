import { Router } from 'express';
import * as orgController from '../controllers/organization.controller.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  validate({ query: orgController.listOrganizationsQuerySchema }),
  orgController.listPublicOrganizations,
);
router.post(
  '/apply',
  publicSubmitLimiter,
  validate({ body: orgController.applyOrganizationSchema }),
  orgController.submitOrganizationApplication,
);
router.get('/:id', orgController.getPublicOrganization);

export default router;
