import { Types } from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { AuditLog } from '../models/AuditLog.js';
import { Organization, type OrganizationService } from '../models/Organization.js';

export interface OrganizationFilter {
  city?: string;
  service?: OrganizationService;
  lat?: number;
  lng?: number;
  maxDistanceKm?: number;
}

export async function listVerifiedOrganizations(filter: OrganizationFilter) {
  const query: Record<string, unknown> = { status: 'verified' };

  if (filter.city) {
    query['location.city'] = new RegExp(
      `^${filter.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      'i',
    );
  }

  if (filter.service) {
    query.services = filter.service;
  }

  if (typeof filter.lat === 'number' && typeof filter.lng === 'number') {
    const maxDistanceMeters = (filter.maxDistanceKm ?? 100) * 1000;
    query['location.point'] = {
      $nearSphere: {
        $geometry: {
          type: 'Point',
          coordinates: [filter.lng, filter.lat],
        },
        $maxDistance: maxDistanceMeters,
      },
    };
  }

  return Organization.find(query).select('-verificationDocs').limit(50).lean();
}

export async function getVerifiedOrganizationById(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid organization identifier');
  }

  const org = await Organization.findOne({ _id: id, status: 'verified' })
    .select('-verificationDocs')
    .lean();

  if (!org) {
    throw new AppError(404, 'ORG_NOT_FOUND', 'Verified organization not found');
  }

  return org;
}

export interface ApplyOrganizationInput {
  name: string;
  description: string;
  services: OrganizationService[];
  location: {
    region: string;
    city: string;
    address: string;
    coordinates: [number, number];
  };
  operatingHours: string;
  contacts: {
    phone?: string;
    hotline?: string;
    email?: string;
    website?: string;
  };
  verificationDocs?: string[];
}

export async function applyOrganization(input: ApplyOrganizationInput) {
  const created = await Organization.create({
    name: input.name,
    description: input.description,
    services: input.services,
    location: {
      region: input.location.region,
      city: input.location.city,
      address: input.location.address,
      point: {
        type: 'Point',
        coordinates: input.location.coordinates,
      },
    },
    operatingHours: input.operatingHours,
    contacts: input.contacts,
    verificationDocs: input.verificationDocs ?? [],
    status: 'pending',
  });

  return {
    id: created._id.toString(),
    name: created.name,
    status: created.status,
    createdAt: created.createdAt,
  };
}

export async function verifyOrganization(
  id: string,
  status: 'verified' | 'rejected',
  actorId: string,
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid organization identifier');
  }

  const org = await Organization.findByIdAndUpdate(
    id,
    { status, lastCheckedAt: new Date() },
    { new: true },
  ).lean();

  if (!org) {
    throw new AppError(404, 'ORG_NOT_FOUND', 'Organization not found');
  }

  await AuditLog.create({
    actorId: new Types.ObjectId(actorId),
    action: `ORGANIZATION_${status.toUpperCase()}`,
    entity: 'Organization',
    entityId: id,
  });

  return org;
}

// ===== ORGANIZATION APPLICATION FLOW =====
import { OrganizationApplication } from '../models/OrganizationApplication.js';
import { generateReferenceCode, hashSensitiveToken } from '../utils/crypto.js';

export interface SubmitApplicationInput {
  organizationName: string;
  email: string;
  phone: string;
  organizationType: string;
  description: string;
  address: string;
  servicesOffered: string[];
  languages: string[];
  contactPerson?: { name?: string; position?: string };
}

export async function submitOrganizationApplication(input: SubmitApplicationInput) {
  const email = input.email.trim().toLowerCase();

  const existing = await OrganizationApplication.findOne({ email });
  if (existing) {
    throw new AppError(
      409,
      'DUPLICATE_APPLICATION',
      'An application with this email already exists',
    );
  }

  const existingOrganization = await Organization.findOne({ email });
  if (existingOrganization) {
    throw new AppError(
      409,
      'ORGANIZATION_EXISTS',
      'An organization with this email already exists',
    );
  }

  const referenceCode = generateReferenceCode();
  const referenceTokenHash = hashSensitiveToken(referenceCode, true);

  try {
    const application = await OrganizationApplication.create({
      ...input,
      email,
      referenceTokenHash,
      status: 'pending',
    });

    return {
      applicationId: application._id.toString(),
      referenceCode,
      status: application.status,
      createdAt: application.createdAt,
    };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError(
        409,
        'DUPLICATE_APPLICATION',
        'An application with this email already exists',
      );
    }
    throw error;
  }
}

export async function getOrganizationApplicationStatus(id: string, referenceCode: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid application identifier');
  }

  const referenceTokenHash = hashSensitiveToken(referenceCode, true);

  const application = await OrganizationApplication.findOne({
    _id: id,
    referenceTokenHash,
  }).select('organizationName status createdAt reviewedAt rejectionReason');

  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
  }

  return {
    applicationId: application._id.toString(),
    organizationName: application.organizationName,
    status: application.status,
    createdAt: application.createdAt,
    reviewedAt: application.reviewedAt,
    rejectionReason: application.status === 'rejected' ? application.rejectionReason : null,
  };
}
