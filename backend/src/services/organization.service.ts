import { Types } from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { AuditLog } from '../models/AuditLog.js';
import { Organization, type OrganizationService, type OrganizationStatus } from '../models/Organization.js';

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
    query['location.city'] = new RegExp(`^${filter.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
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

  return Organization.find(query)
    .select('-verificationDocs')
    .limit(50)
    .lean();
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
  status: Extract<OrganizationStatus, 'verified' | 'rejected'>,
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
