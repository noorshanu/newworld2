"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
// Load `.env` before any validation. Nest imports this module very early (e.g. MongoModule),
// so `process.env` must be populated before Zod runs.
require("dotenv/config");
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    MONGODB_URI: zod_1.z.string().min(1),
    JWT_ACCESS_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_ISSUER: zod_1.z.string().min(1).default('newworldchat'),
    JWT_ACCESS_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(3600), // 60m
    JWT_REFRESH_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(2592000), // 30d
    EMAIL_SMTP_HOST: zod_1.z.string().min(1).optional(),
    EMAIL_SMTP_PORT: zod_1.z.coerce.number().int().positive().optional(),
    EMAIL_SMTP_USER: zod_1.z.string().min(1).optional(),
    EMAIL_SMTP_PASS: zod_1.z.string().min(1).optional(),
    EMAIL_FROM: zod_1.z.string().min(1).optional(),
    BASE_URL: zod_1.z.string().min(1).optional(), // for verification/reset links
    TWO_FA_ENCRYPTION_KEY: zod_1.z.string().min(32), // used to encrypt/decrypt TOTP secret at rest
    /**
     * Encrypts custodial wallet private keys at rest. If omitted, TWO_FA_ENCRYPTION_KEY is used (dev only — set a dedicated secret in production).
     */
    WALLET_ENCRYPTION_KEY: zod_1.z.string().min(32).optional(),
    /** Public platform treasury (hot wallet) — user deposits may be swept here; optional in dev. */
    TREASURY_EVM_ADDRESS: zod_1.z
        .string()
        .regex(/^0x[a-fA-F0-9]{40}$/)
        .optional(),
    TREASURY_SOL_ADDRESS: zod_1.z.string().min(32).max(64).optional(),
    RATE_LIMIT_REGISTER_LIMIT: zod_1.z.coerce.number().int().positive().default(10),
    RATE_LIMIT_REGISTER_WINDOW_SECONDS: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(60),
    RATE_LIMIT_LOGIN_LIMIT: zod_1.z.coerce.number().int().positive().default(15),
    RATE_LIMIT_LOGIN_WINDOW_SECONDS: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(900),
    /** Comma-separated emails that receive admin privileges on register (trimmed, lowercased). */
    ADMIN_EMAILS: zod_1.z.string().optional(),
});
exports.env = envSchema.parse(process.env);
//# sourceMappingURL=env.js.map