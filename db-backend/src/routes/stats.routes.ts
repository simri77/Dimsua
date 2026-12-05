import { Router } from 'express';
import { env } from '../config/env.js';
import { Organization } from '../models/Organization.js';
import { Story } from '../models/Story.js';
import { Question } from '../models/Question.js';
import { SupportRequest } from '../models/SupportRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const cutoff = new Date(Date.now() - env.ORG_RECHECK_DAYS * 24 * 60 * 60 * 1000);
  const [
    pendingOrganizations,
    pendingStories,
    unansweredQuestions,
    overdueOrganizations,
    verifiedOrganizations,
    statusCounts,
    referredCount,
    consentCount,
  ] = await Promise.all([
    Organization.countDocuments({ status: 'pending' }),
    Story.countDocuments({ status: 'pending' }),
    Question.countDocuments({ status: 'pending' }),
    Organization.countDocuments({ status: 'verified', $or: [{ lastCheckedAt: { $exists: false } }, { lastCheckedAt: { $lt: cutoff } }] }),
    Organization.countDocuments({ status: 'verified' }),
    SupportRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    SupportRequest.countDocuments({ status: 'referred' }),
    SupportRequest.countDocuments({ consentToShare: true, organizationId: { $exists: true } }),
  ]);

  sendSuccess(res, {
    pendingOrganizations,
    pendingStories,
    unansweredQuestions,
    openSafetyReports: 0,
    overdueRechecks: overdueOrganizations,
    verifiedOrganizations,
    requestCountsByStatus: Object.fromEntries(statusCounts.map((row: { _id: string; count: number }) => [row._id, row.count])),
    requestsReferredWithConsent: consentCount,
    referredRequests: referredCount,
    averageTimeToFirstResponse: { overallMinutes: null, perOrganization: [] },
  });
}));

export default router;
