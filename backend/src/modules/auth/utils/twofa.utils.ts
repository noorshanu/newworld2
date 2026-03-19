import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';
import { TOTP } from 'otplib';
import { env } from '@common/config/env';

function deriveAesKey(): Buffer {
  // Turn arbitrary passphrase into a fixed-length 32-byte AES key.
  return createHash('sha256').update(env.TWO_FA_ENCRYPTION_KEY, 'utf8').digest();
}

export function encryptTwoFactorSecret(secret: string): string {
  const key = deriveAesKey();
  const iv = randomBytes(12); // recommended GCM IV length

  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, ciphertext]).toString('base64url');
}

export function decryptTwoFactorSecret(encrypted: string): string {
  const buf = Buffer.from(encrypted, 'base64url');
  const iv = buf.subarray(0, 12);
  const authTag = buf.subarray(12, 28); // 16 bytes
  const ciphertext = buf.subarray(28);

  const key = deriveAesKey();
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString('utf8');
}

export function verifyGoogleAuthenticatorCode(params: {
  code: string;
  secret: string;
}): Promise<boolean> {
  const totp = new TOTP();

  // `epochTolerance` allows small clock drift between client/server.
  // 30 means +-30 seconds depending on the client's clock skew.
  return totp
    .verify(params.code, {
      secret: params.secret,
      epochTolerance: 30,
    })
    .then((result) => result.valid);
}

