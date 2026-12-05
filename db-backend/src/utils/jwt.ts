import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

export interface AdminTokenPayload { sub: string; role: 'admin'; admin: true }
export function signAdminAccessToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.ADMIN_JWT_ACCESS_SECRET, { expiresIn: '15m', issuer: 'hv-admin', audience: 'hv-admin-api' });
}
export function signAdminRefreshToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.ADMIN_JWT_REFRESH_SECRET, { expiresIn: '7d', issuer: 'hv-admin', audience: 'hv-admin-api' });
}
export function verifyAdminAccessToken(token: string): AdminTokenPayload {
  return jwt.verify(token, env.ADMIN_JWT_ACCESS_SECRET, { issuer: 'hv-admin', audience: 'hv-admin-api' }) as AdminTokenPayload;
}
export function verifyAdminRefreshToken(token: string): AdminTokenPayload {
  return jwt.verify(token, env.ADMIN_JWT_REFRESH_SECRET, { issuer: 'hv-admin', audience: 'hv-admin-api' }) as AdminTokenPayload;
}
export function getAdminCookieOptions(maxAgeMs: number): CookieOptions {
  const secure = env.NODE_ENV === 'production';
  return { httpOnly: true, secure, sameSite: secure ? 'strict' : 'lax', path: '/', maxAge: maxAgeMs };
}
