"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeEmail = normalizeEmail;
exports.sha256Hex = sha256Hex;
exports.generateVerificationToken = generateVerificationToken;
exports.generateEmailOtp = generateEmailOtp;
const crypto_1 = require("crypto");
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
function sha256Hex(input) {
    return (0, crypto_1.createHash)('sha256').update(input).digest('hex');
}
function generateVerificationToken() {
    // base64url token safe for URLs.
    return (0, crypto_1.randomBytes)(32).toString('base64url');
}
/** 6-digit numeric OTP for email (leading zeros allowed). */
function generateEmailOtp() {
    return String((0, crypto_1.randomInt)(0, 1_000_000)).padStart(6, '0');
}
//# sourceMappingURL=auth.validations.js.map