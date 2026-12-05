import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { ORGANIZATION_SERVICES, Organization } from '../models/Organization.js';

import type { Request, Response } from 'express';
import {
  getVerifiedOrganizationById,
  listVerifiedOrganizations,
  verifyOrganization,
  submitOrganizationApplication as createOrganizationApplication,
  getOrganizationApplicationStatus as getOrganizationApplicationStatusService,
} from '../services/organization.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listOrganizationsQuerySchema = z
  .object({
    city: z.string().trim().min(1).max(80).optional(),
    service: z.enum(ORGANIZATION_SERVICES).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    maxDistanceKm: z.coerce.number().min(1).max(1000).optional(),
  })
  .refine(
    (q) =>
      (q.lat === undefined && q.lng === undefined) || (q.lat !== undefined && q.lng !== undefined),
    { message: 'Both lat and lng are required for proximity search' },
  );

export const applyOrganizationSchema = z.object({
  organizationName: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(40),
  organizationType: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(2000),
  address: z.string().trim().min(2).max(250),
  servicesOffered: z.array(z.string().trim().min(1)).default([]),
  languages: z.array(z.string().trim().min(1)).default([]),
  contactPerson: z
    .object({
      name: z.string().trim().max(100).optional(),
      position: z.string().trim().max(100).optional(),
    })
    .optional(),
});

export const verifyOrganizationSchema = z.object({
  status: z.enum(['verified', 'rejected']),
});

export const listPublicOrganizations = asyncHandler(async (req: Request, res: Response) => {
  const filter = req.query as unknown as z.infer<typeof listOrganizationsQuerySchema>;
  const organizations = await listVerifiedOrganizations(filter);
  sendSuccess(res, { organizations });
});

export const getPublicOrganization = asyncHandler(async (req: Request, res: Response) => {
  const organization = await getVerifiedOrganizationById(req.params.id ?? '');
  sendSuccess(res, { organization });
});

export const submitOrganizationApplication = asyncHandler(async (req: Request, res: Response) => {
  const body = applyOrganizationSchema.parse(req.body);
  const application = await createOrganizationApplication(body);
  sendSuccess(res, { application }, 201);
});

export const getOrganizationApplicationStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const referenceCode = z.string().min(1).parse(req.query.referenceCode);
    const application = await getOrganizationApplicationStatusService(
      req.params.id ?? '',
      referenceCode,
    );
    sendSuccess(res, { application });
  },
);

export const adminListOrganizations = asyncHandler(async (req: Request, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const filter = status && ['pending', 'verified', 'rejected'].includes(status) ? { status } : {};
  const organizations = await Organization.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  sendSuccess(res, { organizations });
});

export const adminVerifyOrganization = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  const { status } = req.body as z.infer<typeof verifyOrganizationSchema>;
  const organization = await verifyOrganization(req.params.id ?? '', status, req.user.id);
  sendSuccess(res, { organization });
});
