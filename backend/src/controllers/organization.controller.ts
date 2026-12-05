import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { ORGANIZATION_SERVICES, Organization } from '../models/Organization.js';
import {
  applyOrganization,
  getVerifiedOrganizationById,
  listVerifiedOrganizations,
  verifyOrganization,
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
    (q) => (q.lat === undefined && q.lng === undefined) || (q.lat !== undefined && q.lng !== undefined),
    { message: 'Both lat and lng are required for proximity search' },
  );

export const applyOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(2000),
  services: z.array(z.enum(ORGANIZATION_SERVICES)).min(1),
  location: z.object({
    region: z.string().trim().min(2).max(100),
    city: z.string().trim().min(2).max(100),
    address: z.string().trim().min(2).max(250),
    coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
  }),
  operatingHours: z.string().trim().min(2).max(200),
  contacts: z.object({
    phone: z.string().trim().max(40).optional(),
    hotline: z.string().trim().max(40).optional(),
    email: z.string().email().optional(),
    website: z.string().url().optional(),
  }),
  verificationDocs: z.array(z.string().trim().min(1)).max(10).optional(),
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
  const body = req.body as z.infer<typeof applyOrganizationSchema>;
  const application = await applyOrganization(body);
  sendSuccess(res, { application }, 201);
});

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
