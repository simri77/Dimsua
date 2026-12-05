import { Router } from 'express';
import { AuditLog } from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  actor: z.string().optional(),
  action: z.string().optional(),
  entity: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  sort: z.enum(['timestamp:asc', 'timestamp:desc']).default('timestamp:desc'),
});

const router = Router();
router.get('/', validate({ query: querySchema }), asyncHandler(async (req, res) => {
  const { page, limit, actor, action, entity, from, to, sort } = req.query as z.infer<typeof querySchema>;
  const filter: Record<string, unknown> = {};
  if (actor) filter.actorId = actor;
  if (action) filter.action = action;
  if (entity) filter.entity = entity;
  if (from || to) filter.timestamp = { ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(to) } : {}) };
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).populate('actorId', 'name email role').sort({ timestamp: sort === 'timestamp:asc' ? 1 : -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);
  sendSuccess(res, { logs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

export default router;
