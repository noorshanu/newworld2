# NEWWORLDCHAT V3 - Backend (Auth + Security Bootstrap)

This is the production-ready starting backend for **NEWWORLDCHAT V3** using:
- Node.js + NestJS (Express)
- TypeScript
- MongoDB (Mongoose)
- JWT access + refresh tokens
- Email verification + forgot/reset password (SMTP via `nodemailer`)
- Optional TOTP 2FA verification (Google Authenticator format)
- Centralized error handling + logging interceptor

## Current status
At this stage, **`/modules/auth` is fully implemented**. `user`, `wallet`, and `ledger` modules are scaffolded as placeholders so the Nest app boots cleanly.

## Prerequisites
- Node.js 20+ (current project supports modern Node; tested with Node 23)
- MongoDB running and accessible

## Setup
1. Copy env template:
   - `cp .env.example .env`
2. Edit `.env`:
   - Provide `MONGODB_URI`
   - Provide `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `TWO_FA_ENCRYPTION_KEY` (use long random strings)
   - Provide SMTP (see **SMTP setup** below) so registration and password reset can send mail
   - Set `BASE_URL` to your frontend URL (used in verify/reset links)

### SMTP setup

Registration and forgot-password call `EmailService`, which needs **all** of:

| Variable | Example / notes |
|----------|------------------|
| `EMAIL_SMTP_HOST` | `smtp.gmail.com` or `smtp.resend.com` |
| `EMAIL_SMTP_PORT` | `587` (STARTTLS) or `465` (SSL) |
| `EMAIL_SMTP_USER` | Your mailbox login or provider’s SMTP username |
| `EMAIL_SMTP_PASS` | App password / API key (never commit real values) |
| `EMAIL_FROM` | Shown “From” address; must be allowed by the provider (defaults to `EMAIL_SMTP_USER` if omitted) |

**Gmail:** Enable 2-Step Verification, then create an **App password** (Google Account → Security). Use that 16-character value as `EMAIL_SMTP_PASS`, not your normal password. Host `smtp.gmail.com`, port `587`.

**Resend:** Create an API key at [resend.com](https://resend.com). Host `smtp.resend.com`, port `587`, user `resend`, pass `re_...`. `EMAIL_FROM` must use a domain you verified in Resend.

If SMTP is missing, `POST /auth/register` returns **503** with a short message instead of a generic 500.
3. Install dependencies:
   - `npm install`
4. Build:
   - `npm run build`

## Run (dev)
- `npm run dev` (alias) or `npm run start:dev`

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

## Chat (REST + WebSocket)
Requires `Authorization: Bearer <access JWT>`.

**REST**
- `GET /chat/directory` — active users (admins first) for starting a chat
- `GET /chat/requests/incoming` — pending message requests addressed to you
- `GET /chat/conversations` — your 1:1 threads (peers with `isAdmin` sort to the top)
- `GET /chat/conversations/:id/messages`

**Socket.IO** — namespace `/chat`, same JWT in handshake: `auth: { token: "<accessToken>" }` (or `?token=`).

Client events:
- `chat:request` `{ toUserId }` — user→user creates a pending request; if either user is **admin**, opens the thread immediately (no request).
- `chat:respond` `{ requestId, accept }`
- `chat:join` `{ conversationId }` — join the room for live messages
- `message:send` `{ conversationId, text }`

Server events:
- `chat:request:incoming`, `chat:request:rejected`, `chat:conversation:ready`, `chat:conversation:updated`, `message:new`

**Admin**
- Set `ADMIN_EMAILS=admin@example.com,support@example.com` in `.env` (comma-separated). Matching emails get `isAdmin: true` on **register** (update existing users in Mongo if needed).

## Frontend env
- `frontend/.env`: `VITE_API_URL=http://localhost:3000` so login uses the API and chat connects to WebSocket.

### Auth token behavior
- Access token: JWT signed with `JWT_ACCESS_SECRET` (short TTL)
- Refresh token: JWT signed with `JWT_REFRESH_SECRET` and backed by a Mongo `RefreshTokenGrant` per-`jti` (TTL index)
- Refresh rotates the refresh token (`jti` rotation) and validates the latest session `lastJti` in Mongo

### Email flows
- **Signup:** HTML + plain-text email with a **6-digit OTP** and a verify link (`BASE_URL/auth/verify-email?token=…`). `POST /auth/verify-email` accepts either `{ token }` or `{ email, otp }`. On success it returns the same **access + refresh JWT payload as login** (new device session) so the client can go straight to the app.
- **After verify:** **Welcome** email (failure is logged only; verification still succeeds).
- **Forgot password:** Reset email with **6-digit OTP** and link to `BASE_URL/reset-password?token=…`. `POST /auth/reset-password` accepts `{ token, password }` or `{ email, otp, password }`.
- **After password reset:** **Password changed** notice to the same address.

**Mongo:** `EmailVerificationToken` and `PasswordResetToken` now require `otpHash`. Drop stale verification/reset documents from older builds if inserts fail during development.

## Security notes
- Password hashing: `bcrypt` (12 salt rounds)
- Rate limiting: in-memory per-IP limits for `POST /auth/register` and `POST /auth/login` (single process; not shared across replicas)
- Device + IP logging: stored in Mongo `AuthDeviceSession`
- Account status enforced during login:
  - `PENDING_VERIFICATION` blocks login until email is verified
  - `SUSPENDED` / `BLOCKED` blocks login + refresh

## Custodial wallets (EVM + Solana)

- **JWT required.** `GET /wallet/custodial` — your deposit addresses + optional treasury pubkeys from env.  
- `POST /wallet/custodial` body `{ "chain": "evm" | "solana" }` — creates a unique keypair; **private keys are AES-GCM encrypted** at rest (`WALLET_ENCRYPTION_KEY` or fallback to `TWO_FA_ENCRYPTION_KEY` in dev).  
- **Treasury:** set `TREASURY_EVM_ADDRESS` (0x + 40 hex) and/or `TREASURY_SOL_ADDRESS` (base58) for the platform settlement wallets where consolidated funds go (exchange-style; sweeps are not auto-run in this repo).  
- On-chain balance indexing and sweep cron are **out of scope** for this bootstrap—deposit detection would be a follow-up.

## Next modules
Once you confirm the auth module flow is correct for your frontend, we’ll implement:
1. `modules/user` (profile, username uniqueness, referral tracking)
2. `modules/wallet` (ledger-backed internal multi-asset balances)
3. `modules/ledger` (atomic transactions; no direct wallet updates)

