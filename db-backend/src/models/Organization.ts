// Keep in sync with backend/src/models
import mongoose, { Schema, type Document } from 'mongoose';

export const ORGANIZATION_SERVICES = ['counseling', 'legal', 'health', 'safety', 'police', 'information'] as const;
export type OrganizationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export interface IOrganization extends Document {
  name: string;
  description: string;
  services: string[];
  location: { region: string; city: string; address: string; point: { type: 'Point'; coordinates: [number, number] } };
  operatingHours: string;
  contacts: { phone?: string; hotline?: string; email?: string; website?: string };
  verificationDocs: string[];
  status: OrganizationStatus;
  lastCheckedAt?: Date;
  rejectionReason?: string;
  recheckNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  services: { type: [String], enum: ORGANIZATION_SERVICES, required: true },
  location: {
    region: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    point: { type: { type: String, enum: ['Point'], default: 'Point', required: true }, coordinates: { type: [Number], required: true } },
  },
  operatingHours: { type: String, required: true },
  contacts: { phone: String, hotline: String, email: String, website: String },
  verificationDocs: { type: [String], default: [] },
  status: { type: String, enum: ['pending', 'verified', 'rejected', 'suspended'], default: 'pending' },
  lastCheckedAt: Date,
  rejectionReason: { type: String, trim: true, maxlength: 1000 },
  recheckNote: { type: String, trim: true, maxlength: 1000 },
}, { timestamps: true });
organizationSchema.index({ 'location.point': '2dsphere' });
organizationSchema.index({ status: 1, 'location.city': 1 });
organizationSchema.index({ status: 1, services: 1 });
export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
