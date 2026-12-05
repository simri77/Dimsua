import type { Request, Response } from 'express';
import { z } from 'zod';
import { changeAdminPassword, loginAdmin, refreshAdmin } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getAdminCookieOptions } from '../utils/jwt.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';

export const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(8).max(128), newPassword: z.string().min(12).max(128) });

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const result = await loginAdmin(email, password);
  res.cookie('hv_admin_access', result.accessToken, getAdminCookieOptions(15 * 60 * 1000));
  res.cookie('hv_admin_refresh', result.refreshToken, getAdminCookieOptions(7 * 24 * 60 * 60 * 1000));
  sendSuccess(res, { user: result.user });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.hv_admin_refresh as string | undefined;
  if (!token) throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Admin refresh session not found');
  const result = await refreshAdmin(token);
  res.cookie('hv_admin_access', result.accessToken, getAdminCookieOptions(15 * 60 * 1000));
  res.cookie('hv_admin_refresh', result.refreshToken, getAdminCookieOptions(7 * 24 * 60 * 60 * 1000));
  sendSuccess(res, { refreshed: true });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('hv_admin_access', getAdminCookieOptions(0));
  res.clearCookie('hv_admin_refresh', getAdminCookieOptions(0));
  sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const user = await User.findById(req.admin.id);
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'Admin account not found');
  sendSuccess(res, { user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role, mustChangePassword: user.mustChangePassword === true } });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
  await changeAdminPassword(req.admin.id, currentPassword, newPassword);
  sendSuccess(res, { changed: true });
});
