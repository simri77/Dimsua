import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const isTestEnv = process.env.NODE_ENV === 'test';
const envPath = fs.existsSync(path.resolve(process.cwd(), '.env'))
  ? path.resolve(process.cwd(), '.env')
  : null;
if (envPath) dotenv.config({ path: envPath });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  MONGODB_URI: z.string().min(1).default('mongodb://localhost:27017/her_voice'),
  ADMIN_CORS_ORIGINS: z.string().default('http://localhost:5174'),
  ADMIN_JWT_ACCESS_SECRET: isTestEnv
    ? z.string().min(16).default('test-admin-access-secret')
    : z.string({ required_error: 'ADMIN_JWT_ACCESS_SECRET is required' }).min(16),
  ADMIN_JWT_REFRESH_SECRET: isTestEnv
    ? z.string().min(16).default('test-admin-refresh-secret')
    : z.string({ required_error: 'ADMIN_JWT_REFRESH_SECRET is required' }).min(16),
  ORG_RECHECK_DAYS: z.coerce.number().int().positive().default(90),
  TOKEN_HASH_PEPPER: z.string().default(''),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('[ENV ERROR] Invalid environment variable(s):');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.') || 'ENV'}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginsList: parsed.data.ADMIN_CORS_ORIGINS.split(',').map((v) => v.trim()).filter(Boolean),
};
