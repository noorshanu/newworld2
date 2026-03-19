import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGODB_URI: z.string().min(1),

  REDIS_HOST: z.string().min(1).default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().min(1).optional(),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1).default('newworldchat'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900), // 15m
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000), // 30d

  EMAIL_SMTP_HOST: z.string().min(1).optional(),
  EMAIL_SMTP_PORT: z.coerce.number().int().positive().optional(),
  EMAIL_SMTP_USER: z.string().min(1).optional(),
  EMAIL_SMTP_PASS: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(1).optional(),
  BASE_URL: z.string().min(1).optional(), // for verification/reset links

  TWO_FA_ENCRYPTION_KEY: z.string().min(32), // used to encrypt/decrypt TOTP secret at rest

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
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);

