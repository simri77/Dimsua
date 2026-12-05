import { Router } from 'express';
import * as orgController from '../controllers/organization.controller.js';
import * as applicationController from '../controllers/organizationApplication.controller.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  validate({ query: orgController.listOrganizationsQuerySchema }),
  orgController.listPublicOrganizations,
);
router.post('/apply', publicSubmitLimiter, applicationController.submitApplication);

router.get('/application/:id', applicationController.getApplicationStatus);

router.get('/:id', orgController.getPublicOrganization);

export default router;
