import type { NextFunction, Request, Response } from 'express';
import { verifyAdminAccessToken } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

declare global { namespace Express { interface Request { admin?: { id: string; mustChangePassword: boolean } } } }
export const authenticateAdmin = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const cookieToken = req.cookies?.hv_admin_access as string | undefined;
  const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7).trim() : undefined;
  const token = cookieToken ?? bearer;
  if (!token) return void sendError(res, 401, 'UNAUTHORIZED', 'Admin authentication required');
  try {
    const decoded = verifyAdminAccessToken(token);
    if (decoded.role !== 'admin' || decoded.admin !== true) throw new Error('Not an admin token');
    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive || user.role !== 'admin') {
      sendError(res, 403, 'FORBIDDEN', 'An active admin account is required');
      return;
    }
    req.admin = { id: decoded.sub, mustChangePassword: user.mustChangePassword === true };
    next();
  } catch {
    sendError(res, 401, 'INVALID_TOKEN', 'Admin session is invalid or expired');
  }
});

export function requirePasswordChanged(req: Request, res: Response, next: NextFunction): void {
  if (req.admin?.mustChangePassword) {
    sendError(res, 403, 'PASSWORD_CHANGE_REQUIRED', 'Change your temporary password before continuing');
    return;
  }
  next();
}
