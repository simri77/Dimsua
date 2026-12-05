import type { NextFunction, Request, Response } from 'express';
import sanitize from 'mongo-sanitize';
import type { ZodSchema } from 'zod';
import { sendError } from '../utils/response.js';

export function sanitizeInputs(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') req.body = sanitize(req.body);
  if (req.query && typeof req.query === 'object') req.query = sanitize(req.query);
  if (req.params && typeof req.params === 'object') req.params = sanitize(req.params);
  next();
}
export function validate(schemas: { body?: ZodSchema; query?: ZodSchema; params?: ZodSchema }) {
  return (req: Request, res: Response, next: NextFunction): void => {
    for (const [key, schema] of Object.entries(schemas) as [ 'body' | 'query' | 'params', ZodSchema ][]) {
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        sendError(res, 400, 'VALIDATION_ERROR', `Invalid ${key}`, result.error.flatten().fieldErrors);
        return;
      }
      req[key] = result.data;
    }
    next();
  };
}
