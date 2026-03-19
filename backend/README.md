# NEWWORLDCHAT V3 - Backend (Auth + Security Bootstrap)

This is the production-ready starting backend for **NEWWORLDCHAT V3** using:
- Node.js + NestJS (Express)
- TypeScript
- MongoDB (Mongoose)
- Redis (refresh-token state + login/register rate limiting)
- JWT access + refresh tokens
- Email verification + forgot/reset password (SMTP via `nodemailer`)
- Optional TOTP 2FA verification (Google Authenticator format)
- Centralized error handling + logging interceptor

## Current status
At this stage, **`/modules/auth` is fully implemented**. `user`, `wallet`, and `ledger` modules are scaffolded as placeholders so the Nest app boots cleanly.

## Prerequisites
- Node.js 20+ (current project supports modern Node; tested with Node 23)
- MongoDB running and accessible
- Redis running and accessible

## Setup
1. Copy env template:
   - `cp .env.example .env`
2. Edit `.env`:
   - Provide `MONGODB_URI`
   - Provide `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `TWO_FA_ENCRYPTION_KEY` (use long random strings)
   - Provide SMTP credentials (`EMAIL_SMTP_*`) if you want email verification and password reset to actually send mail
   - Set `BASE_URL` so links in emails point to your frontend
3. Install dependencies:
   - `npm install`
4. Build:
   - `npm run build`

## Run (dev)
- `npm run start:dev`

## Run (prod build)
1. `npm run build`
2. `npm start`

## API Routes (auth)
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `POST /auth/verify-email`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Auth token behavior
- Access token: JWT signed with `JWT_ACCESS_SECRET` (short TTL)
- Refresh token: JWT signed with `JWT_REFRESH_SECRET` and also stored in Redis per-`jti`
- Refresh rotates the refresh token (`jti` rotation) and validates the latest session `lastJti` in Mongo

## Security notes
- Password hashing: `bcrypt` (12 salt rounds)
- Rate limiting: Redis-backed per-IP limits for `POST /auth/register` and `POST /auth/login`
- Device + IP logging: stored in Mongo `AuthDeviceSession`
- Account status enforced during login:
  - `PENDING_VERIFICATION` blocks login until email is verified
  - `SUSPENDED` / `BLOCKED` blocks login + refresh

## Next modules
Once you confirm the auth module flow is correct for your frontend, we’ll implement:
1. `modules/user` (profile, username uniqueness, referral tracking)
2. `modules/wallet` (ledger-backed internal multi-asset balances)
3. `modules/ledger` (atomic transactions; no direct wallet updates)

