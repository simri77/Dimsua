import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { sendError } from '../utils/response.js';

export class AppError extends Error {
  constructor(public readonly statusCode: number, public readonly code: string, message: string) {
    super(message);
  }
}
export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 404, 'NOT_FOUND', 'Resource not found');
}
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) return void sendError(res, err.statusCode, err.code, err.message);
  if (err instanceof ZodError) return void sendError(res, 400, 'VALIDATION_ERROR', 'Invalid request data', err.flatten().fieldErrors);
  logger.error({ errName: err instanceof Error ? err.name : 'UnknownError' }, 'Unhandled server error');
  sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected error occurred');
}
