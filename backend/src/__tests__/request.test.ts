import { describe, expect, it } from 'vitest';
import { AppError } from '../middleware/errorHandler.js';
import { assertReferralConsent, createSupportRequest } from '../services/request.service.js';
import {
  decryptContactDetails,
  encryptContactDetails,
  generateReferenceCode,
  hashSensitiveToken,
} from '../utils/crypto.js';

describe('Privacy & Support Request Rules', () => {
  it('generates human-friendly reference codes and hashes them irreversibly with normalization', () => {
    const plainCode = generateReferenceCode();

    expect(plainCode).toMatch(/^HV-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);

    const hashA = hashSensitiveToken(plainCode, true);
    const hashB = hashSensitiveToken(`  ${plainCode.toLowerCase()}  `, true);

    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(plainCode);
    expect(hashA).toHaveLength(64); // SHA-256 hex digest
  });

  it('encrypts and decrypts optional contact details with AES-256-GCM', () => {
    const secretContact = '+251-911-000-000 (safe after 18:00)';
    const encrypted = encryptContactDetails(secretContact);

    expect(encrypted).not.toContain(secretContact);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptContactDetails(encrypted)).toBe(secretContact);
  });

  it('enforces consentToShare === true before allowing organization referral', async () => {
    expect(() => assertReferralConsent(true)).not.toThrow();
    expect(() => assertReferralConsent(false)).toThrowError(AppError);

    await expect(
      createSupportRequest({
        supportType: 'counseling',
        message: 'I need confidential guidance on safe options.',
        consentToShare: false,
        organizationId: '507f1f77bcf86cd799439011',
      }),
    ).rejects.toMatchObject({
      code: 'CONSENT_REQUIRED',
      statusCode: 403,
    });
  });
});
