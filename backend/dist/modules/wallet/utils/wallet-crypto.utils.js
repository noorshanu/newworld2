"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptWalletSecret = encryptWalletSecret;
exports.decryptWalletSecret = decryptWalletSecret;
const crypto_1 = require("crypto");
const env_1 = require("../../../common/config/env");
function walletKeyMaterial() {
    return env_1.env.WALLET_ENCRYPTION_KEY ?? env_1.env.TWO_FA_ENCRYPTION_KEY;
}
function deriveWalletKey() {
    return (0, crypto_1.createHash)('sha256').update(walletKeyMaterial(), 'utf8').digest();
}
function encryptWalletSecret(plaintext) {
    const key = deriveWalletKey();
    const iv = (0, crypto_1.randomBytes)(12);
    const cipher = (0, crypto_1.createCipheriv)('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, ciphertext]).toString('base64url');
}
function decryptWalletSecret(payload) {
    const buf = Buffer.from(payload, 'base64url');
    const iv = buf.subarray(0, 12);
    const authTag = buf.subarray(12, 28);
    const ciphertext = buf.subarray(28);
    const key = deriveWalletKey();
    const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
//# sourceMappingURL=wallet-crypto.utils.js.map