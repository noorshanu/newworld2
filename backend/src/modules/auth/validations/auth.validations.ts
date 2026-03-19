import { randomBytes, createHash } from 'crypto';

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

