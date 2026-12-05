// Keep in sync with backend/src/models
import mongoose, { Schema, type Document } from 'mongoose';

export type StoryStatus = 'pending' | 'approved' | 'rejected' | 'removed';
export interface IStory extends Document {
  content: string;
  purpose: string;
  language: 'am' | 'om' | 'en';
  status: StoryStatus;
  moderationNote?: string;
  removalTokenHash: string;
  removalRequestedAt?: Date;
  removedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const storySchema = new Schema<IStory>({
  content: { type: String, required: true, trim: true, maxlength: 5000 },
  purpose: { type: String, enum: ['request_help', 'awareness', 'inspiration', 'sharing', 'advice', 'other'], required: true },
  language: { type: String, enum: ['am', 'om', 'en'], required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'removed'], default: 'pending' },
  moderationNote: { type: String, trim: true, maxlength: 500 },
  removalTokenHash: { type: String, required: true, select: false },
  removalRequestedAt: Date,
  removedAt: Date,
}, { timestamps: true });
storySchema.index({ status: 1, createdAt: -1 });
storySchema.index({ language: 1, status: 1 });
export const Story = mongoose.model<IStory>('Story', storySchema);
