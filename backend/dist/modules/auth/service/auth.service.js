"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = require("crypto");
const mongoose_1 = require("mongoose");
const env_1 = require("../../../common/config/env");
const security_service_1 = require("../../security/service/security.service");
const security_event_schema_1 = require("../../../database/schemas/security-event.schema");
const auth_repository_1 = require("../repository/auth.repository");
const email_service_1 = require("./email.service");
const redis_module_1 = require("../../../database/redis/redis.module");
const twofa_utils_1 = require("../utils/twofa.utils");
const auth_validations_1 = require("../validations/auth.validations");
const user_schema_1 = require("../../../database/schemas/user.schema");
function getClientIp(deviceContext) {
    return deviceContext.ip ?? '0.0.0.0';
}
function toPublicUserProfile(user) {
    return {
        id: user._id?.toString?.() ?? String(user._id),
        email: user.email,
        username: user.username,
        avatarUrl: user.avatarUrl,
        status: user.status,
        referralCode: user.referralCode,
    };
}
let AuthService = AuthService_1 = class AuthService {
    constructor(authRepository, emailService, securityService, redis) {
        this.authRepository = authRepository;
        this.emailService = emailService;
        this.securityService = securityService;
        this.redis = redis;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async register(dto, deviceContext) {
        const email = (0, auth_validations_1.normalizeEmail)(dto.email);
        const existing = await this.authRepository.findUserByEmail(email);
        if (existing) {
            throw new common_1.ConflictException('Email already in use');
        }
        const saltRounds = 12;
        const passwordHash = await bcrypt_1.default.hash(dto.password, saltRounds);
        const user = await this.authRepository.createUser({
            email,
            passwordHash,
            referralCode: dto.referralCode,
        });
        const verificationToken = (0, auth_validations_1.generateVerificationToken)();
        const tokenHash = (0, auth_validations_1.sha256Hex)(verificationToken);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await this.authRepository.createEmailVerificationToken({
            userId: user._id,
            tokenHash,
            expiresAt,
        });
        await this.emailService.sendEmailVerification({
            to: user.email,
            token: verificationToken,
        });
        // Optional: structured audit log could be added here.
        return { message: 'Registration successful. Check your email to verify your account.' };
    }
    async login(dto, deviceContext) {
        const email = (0, auth_validations_1.normalizeEmail)(dto.email);
        const user = await this.authRepository.findUserByEmail(email);
        // Generic failure response.
        if (!user) {
            await this.securityService.logEvent({
                type: security_event_schema_1.SecurityEventType.LOGIN_FAILED,
                ip: getClientIp(deviceContext),
                userAgent: deviceContext.userAgent,
                metadata: { email },
            });
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const passwordOk = await bcrypt_1.default.compare(dto.password, user.password);
        if (!passwordOk) {
            await this.securityService.logEvent({
                type: security_event_schema_1.SecurityEventType.LOGIN_FAILED,
                userId: user._id?.toString?.(),
                ip: getClientIp(deviceContext),
                userAgent: deviceContext.userAgent,
                metadata: { email },
            });
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (user.status === user_schema_1.UserStatus.PENDING_VERIFICATION) {
            throw new common_1.ForbiddenException('Email verification required');
        }
        if (user.status === user_schema_1.UserStatus.SUSPENDED || user.status === user_schema_1.UserStatus.BLOCKED) {
            throw new common_1.ForbiddenException('Account is disabled');
        }
        if (user.twoFAEnabled) {
            if (!dto.twoFactorCode) {
                throw new common_1.BadRequestException('twoFactorCode is required');
            }
            if (!user.twoFASecretEncrypted) {
                throw new common_1.InternalServerErrorException('2FA is enabled but the secret is missing');
            }
            let secretPlain;
            try {
                secretPlain = (0, twofa_utils_1.decryptTwoFactorSecret)(user.twoFASecretEncrypted);
            }
            catch {
                throw new common_1.InternalServerErrorException('2FA secret decryption failed');
            }
            const ok = await (0, twofa_utils_1.verifyGoogleAuthenticatorCode)({
                code: dto.twoFactorCode,
                secret: secretPlain,
            });
            if (!ok) {
                await this.securityService.logEvent({
                    type: security_event_schema_1.SecurityEventType.LOGIN_FAILED,
                    userId: user._id?.toString?.(),
                    ip: getClientIp(deviceContext),
                    userAgent: deviceContext.userAgent,
                    metadata: { email, twoFactorCode: 'provided' },
                });
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
        }
        const sid = (0, crypto_1.randomUUID)();
        const deviceId = dto.deviceId ?? deviceContext.deviceId ?? (0, crypto_1.randomBytes)(16).toString('hex');
        const ip = getClientIp(deviceContext);
        const userAgent = deviceContext.userAgent;
        await this.authRepository.createAuthDeviceSession({
            userId: user._id,
            sessionId: sid,
            deviceId,
            ip,
            userAgent,
        });
        const accessJti = (0, crypto_1.randomUUID)();
        const accessToken = jsonwebtoken_1.default.sign({
            typ: 'access',
            sub: user._id.toString(),
            sid,
            jti: accessJti,
            deviceId,
        }, env_1.env.JWT_ACCESS_SECRET, {
            expiresIn: env_1.env.JWT_ACCESS_TTL_SECONDS,
            issuer: env_1.env.JWT_ISSUER,
        });
        const refreshJti = (0, crypto_1.randomUUID)();
        const refreshToken = jsonwebtoken_1.default.sign({
            typ: 'refresh',
            sub: user._id.toString(),
            sid,
            jti: refreshJti,
        }, env_1.env.JWT_REFRESH_SECRET, {
            expiresIn: env_1.env.JWT_REFRESH_TTL_SECONDS,
            issuer: env_1.env.JWT_ISSUER,
        });
        // Persist refresh token state in Redis for revocation + rotation.
        await this.redis.set(`auth:refresh:${refreshJti}`, JSON.stringify({ userId: user._id.toString(), sid, deviceId }), 'EX', env_1.env.JWT_REFRESH_TTL_SECONDS);
        await this.authRepository.updateAuthDeviceSessionLastJti({
            userId: user._id,
            sessionId: sid,
            jti: refreshJti,
        });
        const responseUser = toPublicUserProfile(user);
        return {
            accessToken,
            refreshToken,
            accessTokenExpiresInSeconds: env_1.env.JWT_ACCESS_TTL_SECONDS,
            refreshTokenExpiresInSeconds: env_1.env.JWT_REFRESH_TTL_SECONDS,
            user: {
                id: responseUser.id,
                email: responseUser.email,
                username: responseUser.username,
                status: responseUser.status,
            },
            deviceId,
        };
    }
    async logout(dto, deviceContext) {
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(dto.refreshToken, env_1.env.JWT_REFRESH_SECRET, {
                issuer: env_1.env.JWT_ISSUER,
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (!payload?.sub || payload.typ !== 'refresh' || !payload.sid || !payload.jti) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const redisKey = `auth:refresh:${payload.jti}`;
        const redisVal = await this.redis.get(redisKey).catch(() => null);
        if (!redisVal) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        await this.redis.del(redisKey);
        await this.authRepository.revokeAuthDeviceSession({
            userId: new mongoose_1.Types.ObjectId(payload.sub),
            sessionId: payload.sid,
            revokedAt: new Date(),
        });
        return { message: 'Logged out' };
    }
    async refresh(dto, deviceContext) {
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(dto.refreshToken, env_1.env.JWT_REFRESH_SECRET, {
                issuer: env_1.env.JWT_ISSUER,
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (!payload?.sub || payload.typ !== 'refresh' || !payload.sid || !payload.jti) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const session = await this.authRepository.findAuthDeviceSession({
            userId: new mongoose_1.Types.ObjectId(payload.sub),
            sessionId: payload.sid,
        });
        if (!session || session.revokedAt) {
            throw new common_1.UnauthorizedException('Refresh token revoked');
        }
        // Enforce rotation correctness: the presented token must be the latest one.
        if (session.lastJti && session.lastJti !== payload.jti) {
            await this.securityService.logEvent({
                type: security_event_schema_1.SecurityEventType.SUSPICIOUS_ACTIVITY,
                ip: getClientIp(deviceContext),
                userAgent: deviceContext.userAgent,
                userId: payload.sub,
                metadata: { reason: 'refresh jti mismatch', sid: payload.sid, jti: payload.jti },
            });
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const redisKey = `auth:refresh:${payload.jti}`;
        const redisVal = await this.redis.get(redisKey);
        if (!redisVal) {
            await this.securityService.logEvent({
                type: security_event_schema_1.SecurityEventType.SUSPICIOUS_ACTIVITY,
                ip: getClientIp(deviceContext),
                userAgent: deviceContext.userAgent,
                userId: payload.sub,
                metadata: { reason: 'refresh key missing', sid: payload.sid, jti: payload.jti },
            });
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        let stored;
        try {
            stored = JSON.parse(redisVal);
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (stored.userId !== payload.sub || stored.sid !== payload.sid) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        // Rotate refresh token (jti).
        const newRefreshJti = (0, crypto_1.randomUUID)();
        const newRefreshToken = jsonwebtoken_1.default.sign({
            typ: 'refresh',
            sub: payload.sub,
            sid: payload.sid,
            jti: newRefreshJti,
        }, env_1.env.JWT_REFRESH_SECRET, {
            expiresIn: env_1.env.JWT_REFRESH_TTL_SECONDS,
            issuer: env_1.env.JWT_ISSUER,
        });
        await this.redis.del(redisKey).catch(() => null);
        await this.redis.set(`auth:refresh:${newRefreshJti}`, JSON.stringify({ userId: payload.sub, sid: payload.sid, deviceId: stored.deviceId }), 'EX', env_1.env.JWT_REFRESH_TTL_SECONDS);
        await this.authRepository.updateAuthDeviceSessionLastJti({
            userId: new mongoose_1.Types.ObjectId(payload.sub),
            sessionId: payload.sid,
            jti: newRefreshJti,
            ip: getClientIp(deviceContext),
            userAgent: deviceContext.userAgent,
        });
        const accessJti = (0, crypto_1.randomUUID)();
        const accessToken = jsonwebtoken_1.default.sign({
            typ: 'access',
            sub: payload.sub,
            sid: payload.sid,
            jti: accessJti,
            deviceId: stored.deviceId,
        }, env_1.env.JWT_ACCESS_SECRET, {
            expiresIn: env_1.env.JWT_ACCESS_TTL_SECONDS,
            issuer: env_1.env.JWT_ISSUER,
        });
        const user = await this.authRepository.findUserById(new mongoose_1.Types.ObjectId(payload.sub));
        if (!user) {
            throw new common_1.UnauthorizedException('User no longer exists');
        }
        if (user.status !== user_schema_1.UserStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('User account is not active');
        }
        const responseUser = toPublicUserProfile(user);
        return {
            accessToken,
            refreshToken: newRefreshToken,
            accessTokenExpiresInSeconds: env_1.env.JWT_ACCESS_TTL_SECONDS,
            refreshTokenExpiresInSeconds: env_1.env.JWT_REFRESH_TTL_SECONDS,
            user: {
                id: responseUser.id,
                email: responseUser.email,
                username: responseUser.username,
                status: responseUser.status,
            },
            deviceId: stored.deviceId,
        };
    }
    async verifyEmail(dto) {
        const tokenHash = (0, auth_validations_1.sha256Hex)(dto.token);
        const now = new Date();
        const result = await this.authRepository.consumeEmailVerificationToken(tokenHash, now);
        if (!result) {
            throw new common_1.BadRequestException('Invalid or expired token');
        }
        const user = await this.authRepository.findUserById(result.userId);
        if (!user) {
            throw new common_1.BadRequestException('Invalid token subject');
        }
        if (user.status !== user_schema_1.UserStatus.PENDING_VERIFICATION) {
            throw new common_1.BadRequestException('Email is already verified or account is not in verification state');
        }
        await this.authRepository.setEmailVerified({
            userId: result.userId,
            verifiedAt: now,
        });
        return { message: 'Email verified' };
    }
    async forgotPassword(dto) {
        const email = (0, auth_validations_1.normalizeEmail)(dto.email);
        const user = await this.authRepository.findUserByEmail(email);
        // Prevent user enumeration.
        if (!user) {
            return { message: 'If your email is registered, you will receive a reset link.' };
        }
        const resetToken = (0, auth_validations_1.generateVerificationToken)();
        const tokenHash = (0, auth_validations_1.sha256Hex)(resetToken);
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await this.authRepository.createPasswordResetToken({
            userId: user._id,
            tokenHash,
            expiresAt,
        });
        await this.emailService.sendPasswordReset({
            to: user.email,
            token: resetToken,
        });
        return { message: 'If your email is registered, you will receive a reset link.' };
    }
    async resetPassword(dto) {
        const tokenHash = (0, auth_validations_1.sha256Hex)(dto.token);
        const now = new Date();
        const result = await this.authRepository.consumePasswordResetToken(tokenHash, now);
        if (!result) {
            throw new common_1.BadRequestException('Invalid or expired token');
        }
        const user = await this.authRepository.findUserById(result.userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.status === user_schema_1.UserStatus.BLOCKED || user.status === user_schema_1.UserStatus.SUSPENDED) {
            throw new common_1.ForbiddenException('Account is disabled');
        }
        const saltRounds = 12;
        const passwordHash = await bcrypt_1.default.hash(dto.password, saltRounds);
        await this.authRepository.updatePassword({
            userId: result.userId,
            passwordHash,
        });
        return { message: 'Password reset successful' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_2.Inject)(redis_module_1.REDIS_CLIENT)),
    __metadata("design:paramtypes", [auth_repository_1.AuthRepository,
        email_service_1.EmailService,
        security_service_1.SecurityService, Function])
], AuthService);
//# sourceMappingURL=auth.service.js.map