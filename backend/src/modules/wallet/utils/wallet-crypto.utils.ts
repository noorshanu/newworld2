import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { env } from '@common/config/env';

function walletKeyMaterial(): string {
  return env.WALLET_ENCRYPTION_KEY ?? env.TWO_FA_ENCRYPTION_KEY;
}

function deriveWalletKey(): Buffer {
  return createHash('sha256').update(walletKeyMaterial(), 'utf8').digest();
}

export function encryptWalletSecret(plaintext: string): string {
  const key = deriveWalletKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, ciphertext]).toString('base64url');
}

export function decryptWalletSecret(payload: string): string {
  const buf = Buffer.from(payload, 'base64url');
  const iv = buf.subarray(0, 12);
  const authTag = buf.subarray(12, 28);
  const ciphertext = buf.subarray(28);
  const key = deriveWalletKey();
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
