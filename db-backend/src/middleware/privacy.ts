import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';

export function privacyMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.setHeader('Cache-Control', 'no-store, private');
  const start = Date.now();
  res.on('finish', () => logger.info({ method: req.method, path: req.baseUrl + req.path, statusCode: res.statusCode, durationMs: Date.now() - start }, 'api_request'));
  next();
}
