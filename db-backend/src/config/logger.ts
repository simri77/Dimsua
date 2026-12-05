import pino from 'pino';
import { env } from './env.js';

export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: [
      'password', 'passwordHash', 'token', 'accessToken', 'refreshToken',
      'referenceCode', 'removalToken', 'contactDetails', 'audioUrl', 'message',
      'req.headers.authorization', 'req.headers.cookie', 'req.headers["x-forwarded-for"]',
      'req.headers["x-real-ip"]', 'req.remoteAddress', 'ip', '*.password',
      '*.passwordHash', '*.contactDetails', '*.audioUrl', '*.message', '*.referenceCode', '*.ip',
    ],
    censor: '[REDACTED]',
  },
});
