import { z } from 'zod';

export const supportRequestSchema = z
  .object({
    supportType: z.string().trim().min(2),
    message: z.string().trim().min(5),
    contactDetails: z.string().trim().max(300).optional(),
    safeContactTime: z.string().trim().max(120).optional(),
    consentToShare: z.boolean(),
    organizationId: z.string().trim().optional(),
  })
  .refine((data) => !data.organizationId || data.consentToShare === true, {
    message: 'Consent is required before selecting an organization.',
    path: ['consentToShare'],
  });

export const storyFormSchema = z.object({
  content: z.string().trim().min(10).max(5000),
  purpose: z.enum(['request_help', 'awareness', 'inspiration', 'sharing', 'advice', 'other']),
  language: z.enum(['am', 'om', 'en']),
});

export const questionFormSchema = z.object({
  text: z.string().trim().min(5).max(1500),
  language: z.enum(['am', 'om', 'en']),
});

export const loginFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
