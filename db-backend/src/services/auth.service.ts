import bcrypt from 'bcrypt';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { signAdminAccessToken, signAdminRefreshToken, verifyAdminRefreshToken } from '../utils/jwt.js';

export async function loginAdmin(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user || !user.isActive || user.role !== 'admin') throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const payload = { sub: user._id.toString(), role: 'admin' as const, admin: true as const };
  return {
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role, mustChangePassword: user.mustChangePassword === true },
    accessToken: signAdminAccessToken(payload),
    refreshToken: signAdminRefreshToken(payload),
  };
}

export async function refreshAdmin(refreshToken: string) {
  let decoded;
  try { decoded = verifyAdminRefreshToken(refreshToken); } catch { throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Admin refresh session is invalid'); }
  if (decoded.role !== 'admin' || decoded.admin !== true) throw new AppError(403, 'FORBIDDEN', 'Admin token required');
  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive || user.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Active admin account required');
  const payload = { sub: user._id.toString(), role: 'admin' as const, admin: true as const };
  return { accessToken: signAdminAccessToken(payload), refreshToken: signAdminRefreshToken(payload) };
}

export async function changeAdminPassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || user.role !== 'admin') throw new AppError(404, 'USER_NOT_FOUND', 'Admin account not found');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect');
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();
}
