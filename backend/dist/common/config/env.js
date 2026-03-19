"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    MONGODB_URI: zod_1.z.string().min(1),
    REDIS_HOST: zod_1.z.string().min(1).default('127.0.0.1'),
    REDIS_PORT: zod_1.z.coerce.number().int().positive().default(6379),
    REDIS_PASSWORD: zod_1.z.string().min(1).optional(),
    JWT_ACCESS_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_ISSUER: zod_1.z.string().min(1).default('newworldchat'),
    JWT_ACCESS_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(900), // 15m
    JWT_REFRESH_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(2592000), // 30d
    EMAIL_SMTP_HOST: zod_1.z.string().min(1).optional(),
    EMAIL_SMTP_PORT: zod_1.z.coerce.number().int().positive().optional(),
    EMAIL_SMTP_USER: zod_1.z.string().min(1).optional(),
    EMAIL_SMTP_PASS: zod_1.z.string().min(1).optional(),
    EMAIL_FROM: zod_1.z.string().min(1).optional(),
    BASE_URL: zod_1.z.string().min(1).optional(), // for verification/reset links
    TWO_FA_ENCRYPTION_KEY: zod_1.z.string().min(32), // used to encrypt/decrypt TOTP secret at rest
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
});
exports.env = envSchema.parse(process.env);
//# sourceMappingURL=env.js.map