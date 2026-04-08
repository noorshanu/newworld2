// Load `.env` before any validation. Nest imports this module very early (e.g. MongoModule),
// so `process.env` must be populated before Zod runs.
import 'dotenv/config';

import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGODB_URI: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1).default('newworldchat'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(3600), // 60m
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000), // 30d

  EMAIL_SMTP_HOST: z.string().min(1).optional(),
  EMAIL_SMTP_PORT: z.coerce.number().int().positive().optional(),
  EMAIL_SMTP_USER: z.string().min(1).optional(),
  EMAIL_SMTP_PASS: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(1).optional(),
  BASE_URL: z.string().min(1).optional(), // for verification/reset links

  TWO_FA_ENCRYPTION_KEY: z.string().min(32), // used to encrypt/decrypt TOTP secret at rest

  /**
   * Encrypts custodial wallet private keys at rest. If omitted, TWO_FA_ENCRYPTION_KEY is used (dev only — set a dedicated secret in production).
   */
  WALLET_ENCRYPTION_KEY: z.string().min(32).optional(),

  /** Public platform treasury (hot wallet) — user deposits may be swept here; optional in dev. */
  TREASURY_EVM_ADDRESS: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/)
    .optional(),
  TREASURY_SOL_ADDRESS: z.string().min(32).max(64).optional(),

  RATE_LIMIT_REGISTER_LIMIT: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_REGISTER_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(60),
  RATE_LIMIT_LOGIN_LIMIT: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_LOGIN_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(900),

  /** Comma-separated emails that receive admin privileges on register (trimmed, lowercased). */
  ADMIN_EMAILS: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);

