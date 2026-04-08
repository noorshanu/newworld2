import { randomBytes, createHash, randomInt } from 'crypto';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export function generateVerificationToken(): string {
  // base64url token safe for URLs.
  return randomBytes(32).toString('base64url');
}

/** 6-digit numeric OTP for email (leading zeros allowed). */
export function generateEmailOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

