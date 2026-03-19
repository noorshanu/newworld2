"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptTwoFactorSecret = encryptTwoFactorSecret;
exports.decryptTwoFactorSecret = decryptTwoFactorSecret;
exports.verifyGoogleAuthenticatorCode = verifyGoogleAuthenticatorCode;
const crypto_1 = require("crypto");
const otplib_1 = require("otplib");
const env_1 = require("../../../common/config/env");
function deriveAesKey() {
    // Turn arbitrary passphrase into a fixed-length 32-byte AES key.
    return (0, crypto_1.createHash)('sha256').update(env_1.env.TWO_FA_ENCRYPTION_KEY, 'utf8').digest();
}
function encryptTwoFactorSecret(secret) {
    const key = deriveAesKey();
    const iv = (0, crypto_1.randomBytes)(12); // recommended GCM IV length
    const cipher = (0, crypto_1.createCipheriv)('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, ciphertext]).toString('base64url');
}
function decryptTwoFactorSecret(encrypted) {
    const buf = Buffer.from(encrypted, 'base64url');
    const iv = buf.subarray(0, 12);
    const authTag = buf.subarray(12, 28); // 16 bytes
    const ciphertext = buf.subarray(28);
    const key = deriveAesKey();
    const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return plaintext.toString('utf8');
}
function verifyGoogleAuthenticatorCode(params) {
    const totp = new otplib_1.TOTP();
    // `epochTolerance` allows small clock drift between client/server.
    // 30 means +-30 seconds depending on the client's clock skew.
    return totp
        .verify(params.code, {
        secret: params.secret,
        epochTolerance: 30,
    })
        .then((result) => result.valid);
}
//# sourceMappingURL=twofa.utils.js.map