// Keep in sync with backend/src/models
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export const REQUEST_STATUSES = ['submitted', 'referred', 'in_review', 'responded', 'closed', 'withdrawn'] as const;
export type SupportRequestStatus = (typeof REQUEST_STATUSES)[number];
export interface ISupportRequest extends Document {
  referenceCodeHash: string;
  supportType: string;
  message: string;
  audioUrl?: string;
  contactDetails?: string;
  consentToShare: boolean;
  organizationId?: Types.ObjectId;
  status: SupportRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

const supportRequestSchema = new Schema<ISupportRequest>({
  referenceCodeHash: { type: String, required: true, unique: true, select: false },
  supportType: { type: String, required: true, trim: true, maxlength: 80 },
  message: { type: String, required: true, select: false },
  audioUrl: { type: String, select: false },
  contactDetails: { type: String, select: false },
  consentToShare: { type: Boolean, required: true, default: false },
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' },
  status: { type: String, enum: REQUEST_STATUSES, default: 'submitted' },
}, { timestamps: true });
supportRequestSchema.index({ status: 1, organizationId: 1 });
export const SupportRequest = mongoose.model<ISupportRequest>('SupportRequest', supportRequestSchema);
