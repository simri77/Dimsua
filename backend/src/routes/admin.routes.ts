import { Router } from 'express';
import * as orgController from '../controllers/organization.controller.js';
import * as questionController from '../controllers/question.controller.js';
import * as storyController from '../controllers/story.controller.js';
import { authenticateStaff } from '../middleware/auth.js';
import { requireRoles } from '../middleware/roleGuard.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticateStaff, requireRoles('admin'));

// Organizations verification
router.get('/organizations', orgController.adminListOrganizations);
router.patch(
  '/organizations/:id/verify',
  validate({ body: orgController.verifyOrganizationSchema }),
  orgController.adminVerifyOrganization,
);

// Story moderation
router.get('/stories', storyController.adminListStories);
router.patch(
  '/stories/:id/moderate',
  validate({ body: storyController.moderateStorySchema }),
  storyController.adminModerateStory,
);

// Question answering
router.get('/questions', questionController.adminListPendingQuestions);
router.patch(
  '/questions/:id/answer',
  validate({ body: questionController.answerQuestionSchema }),
  questionController.adminAnswerQuestion,
);

export default router;
