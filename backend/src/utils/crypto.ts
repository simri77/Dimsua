import crypto from 'node:crypto';
import { env } from '../config/env.js';

// Crockford-like readable alphabet without ambiguous characters (0/O, 1/I/L)
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/**
 * Generates a human-friendly support reference code such as "HV-4K9M-7P2X".
 * Plaintext code is returned once to the user and never stored.
 */
export function generateReferenceCode(): string {
  const bytes = crypto.randomBytes(8);
  let chars = '';
  for (let i = 0; i < 8; i++) {
    const byte = bytes[i] ?? 0;
    chars += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return `HV-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

/**
 * Generates an opaque high-entropy removal token for anonymous story authors.
 */
export function generateRemovalToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

/**
 * Normalizes and HMAC-SHA256 hashes a reference code or removal token.
 */
export function hashSensitiveToken(rawValue: string, normalize = false): string {
  const value = normalize ? rawValue.trim().toUpperCase() : rawValue.trim();
  return crypto.createHmac('sha256', env.TOKEN_HASH_PEPPER).update(value).digest('hex');
}

/**
 * Encrypts optional confidential contact details using AES-256-GCM.
 */
export function encryptContactDetails(plaintext: string): string {
  const key = Buffer.from(env.CONTACT_ENCRYPTION_KEY, 'hex');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts AES-256-GCM encrypted contact details for authorized staff access.
 */
export function decryptContactDetails(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted payload');
  }
  const [ivHex, tagHex, dataHex] = parts;
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error('Incomplete encrypted payload');
  }
  const key = Buffer.from(env.CONTACT_ENCRYPTION_KEY, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
