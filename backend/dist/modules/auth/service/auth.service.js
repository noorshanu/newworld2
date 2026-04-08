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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = require("crypto");
const mongoose_1 = require("mongoose");
const env_1 = require("../../../common/config/env");
const security_service_1 = require("../../security/service/security.service");
const security_event_schema_1 = require("../../../database/schemas/security-event.schema");
const auth_repository_1 = require("../repository/auth.repository");
const email_service_1 = require("./email.service");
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
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        status: user.status,
        referralCode: user.referralCode,
        isAdmin: Boolean(user.isAdmin),
    };
}
let AuthService = AuthService_1 = class AuthService {
    constructor(authRepository, emailService, securityService) {
        this.authRepository = authRepository;
        this.emailService = emailService;
        this.securityService = securityService;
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
        const adminEmails = (env_1.env.ADMIN_EMAILS ?? '')
            .split(',')
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean);
        const isAdmin = adminEmails.includes(email);
        const user = await this.authRepository.createUser({
            email,
            passwordHash,
            referralCode: dto.referralCode,
            displayName: dto.displayName?.trim(),
            isAdmin,
        });
        const verificationToken = (0, auth_validations_1.generateVerificationToken)();
        const tokenHash = (0, auth_validations_1.sha256Hex)(verificationToken);
        const otp = (0, auth_validations_1.generateEmailOtp)();
        const otpHash = (0, auth_validations_1.sha256Hex)(otp);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await this.authRepository.createEmailVerificationToken({
            userId: user._id,
            tokenHash,
            otpHash,
            expiresAt,
        });
        await this.emailService.sendSignupVerification({
            to: user.email,
            token: verificationToken,
            otp,
            displayName: user.displayName,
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
        return this.createSessionAndTokens(user, deviceContext, dto.deviceId);
    }
    async adminSignup(dto, deviceContext) {
        const email = (0, auth_validations_1.normalizeEmail)(dto.email);
        const existing = await this.authRepository.findUserByEmail(email);
        if (existing) {
            throw new common_1.ConflictException('Email already in use');
        }
        const passwordHash = await bcrypt_1.default.hash(dto.password, 12);
        const user = await this.authRepository.createUser({
            email,
            passwordHash,
            displayName: dto.displayName?.trim(),
            isAdmin: true,
        });
        await this.authRepository.activateUser({
            userId: user._id,
            emailVerifiedAt: new Date(),
            isAdmin: true,
        });
        const activeUser = await this.authRepository.findUserById(user._id);
        if (!activeUser)
            throw new common_1.InternalServerErrorException('Failed to create admin user');
        return this.createSessionAndTokens(activeUser, deviceContext);
    }
    async adminLogin(dto, deviceContext) {
        const email = (0, auth_validations_1.normalizeEmail)(dto.email);
        const user = await this.authRepository.findUserByEmail(email);
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const passwordOk = await bcrypt_1.default.compare(dto.password, user.password);
        if (!passwordOk)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.isAdmin)
            throw new common_1.ForbiddenException('Admin access required');
        if (user.status !== user_schema_1.UserStatus.ACTIVE)
            throw new common_1.ForbiddenException('Account is disabled');
        return this.createSessionAndTokens(user, deviceContext, dto.deviceId);
    }
    /** Creates device session, refresh grant, and JWT pair (used after login and email verification). */
    async createSessionAndTokens(user, deviceContext, explicitDeviceId) {
        const sid = (0, crypto_1.randomUUID)();
        const deviceId = explicitDeviceId ?? deviceContext.deviceId ?? (0, crypto_1.randomBytes)(16).toString('hex');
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
            isAdmin: Boolean(user.isAdmin),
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
        await this.authRepository.createRefreshTokenGrant({
            jti: refreshJti,
            userId: user._id,
            sid,
            deviceId,
            ttlSeconds: env_1.env.JWT_REFRESH_TTL_SECONDS,
        });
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
                displayName: responseUser.displayName,
                status: responseUser.status,
                isAdmin: responseUser.isAdmin,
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
        const grant = await this.authRepository.findRefreshTokenGrant(payload.jti);
        if (!grant) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        await this.authRepository.deleteRefreshTokenGrant(payload.jti);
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
        const grant = await this.authRepository.findRefreshTokenGrant(payload.jti);
        if (!grant) {
            await this.securityService.logEvent({
                type: security_event_schema_1.SecurityEventType.SUSPICIOUS_ACTIVITY,
                ip: getClientIp(deviceContext),
                userAgent: deviceContext.userAgent,
                userId: payload.sub,
                metadata: { reason: 'refresh grant missing', sid: payload.sid, jti: payload.jti },
            });
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (grant.userId.toString() !== payload.sub || grant.sid !== payload.sid) {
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
        await this.authRepository.deleteRefreshTokenGrant(payload.jti).catch(() => null);
        await this.authRepository.createRefreshTokenGrant({
            jti: newRefreshJti,
            userId: new mongoose_1.Types.ObjectId(payload.sub),
            sid: payload.sid,
            deviceId: grant.deviceId,
            ttlSeconds: env_1.env.JWT_REFRESH_TTL_SECONDS,
        });
        await this.authRepository.updateAuthDeviceSessionLastJti({
            userId: new mongoose_1.Types.ObjectId(payload.sub),
            sessionId: payload.sid,
            jti: newRefreshJti,
            ip: getClientIp(deviceContext),
            userAgent: deviceContext.userAgent,
        });
        const user = await this.authRepository.findUserById(new mongoose_1.Types.ObjectId(payload.sub));
        if (!user) {
            throw new common_1.UnauthorizedException('User no longer exists');
        }
        if (user.status !== user_schema_1.UserStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('User account is not active');
        }
        const accessJti = (0, crypto_1.randomUUID)();
        const accessToken = jsonwebtoken_1.default.sign({
            typ: 'access',
            sub: payload.sub,
            sid: payload.sid,
            jti: accessJti,
            deviceId: grant.deviceId,
            isAdmin: Boolean(user.isAdmin),
        }, env_1.env.JWT_ACCESS_SECRET, {
            expiresIn: env_1.env.JWT_ACCESS_TTL_SECONDS,
            issuer: env_1.env.JWT_ISSUER,
        });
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
                displayName: responseUser.displayName,
                status: responseUser.status,
                isAdmin: responseUser.isAdmin,
            },
            deviceId: grant.deviceId,
        };
    }
    async verifyEmail(dto, deviceContext) {
        const now = new Date();
        const token = dto.token?.trim();
        const otp = dto.otp?.trim();
        const email = dto.email ? (0, auth_validations_1.normalizeEmail)(dto.email) : undefined;
        let result = null;
        if (token) {
            result = await this.authRepository.consumeEmailVerificationByToken((0, auth_validations_1.sha256Hex)(token), now);
        }
        else if (otp && email) {
            if (!/^\d{6}$/.test(otp)) {
                throw new common_1.BadRequestException('Invalid verification code');
            }
            result = await this.authRepository.consumeEmailVerificationByOtp({
                email,
                otpHash: (0, auth_validations_1.sha256Hex)(otp),
                now,
            });
        }
        else {
            throw new common_1.BadRequestException('Provide the verification token from your email link, or your email plus the 6-digit code.');
        }
        if (!result) {
            throw new common_1.BadRequestException('Invalid or expired verification');
        }
        const user = await this.authRepository.findUserById(result.userId);
        if (!user) {
            throw new common_1.BadRequestException('Invalid verification subject');
        }
        if (user.status !== user_schema_1.UserStatus.PENDING_VERIFICATION) {
            throw new common_1.BadRequestException('Email is already verified or account is not in verification state');
        }
        await this.authRepository.setEmailVerified({
            userId: result.userId,
            verifiedAt: now,
        });
        try {
            await this.emailService.sendWelcome({
                to: user.email,
                displayName: user.displayName,
            });
        }
        catch (err) {
            this.logger.warn(`Welcome email failed: ${err?.message ?? err}`);
        }
        const activeUser = await this.authRepository.findUserById(result.userId);
        if (!activeUser) {
            throw new common_1.InternalServerErrorException('User missing after verification');
        }
        const tokens = await this.createSessionAndTokens(activeUser, deviceContext);
        return {
            message: 'Email verified',
            ...tokens,
        };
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
        const otp = (0, auth_validations_1.generateEmailOtp)();
        const otpHash = (0, auth_validations_1.sha256Hex)(otp);
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await this.authRepository.createPasswordResetToken({
            userId: user._id,
            tokenHash,
            otpHash,
            expiresAt,
        });
        await this.emailService.sendPasswordReset({
            to: user.email,
            token: resetToken,
            otp,
        });
        return { message: 'If your email is registered, you will receive a reset link.' };
    }
    async resetPassword(dto) {
        const now = new Date();
        const token = dto.token?.trim();
        let result = null;
        if (token) {
            result = await this.authRepository.consumePasswordResetToken((0, auth_validations_1.sha256Hex)(token), now);
        }
        else if (dto.email?.trim() && dto.otp) {
            const otp = dto.otp.trim();
            if (!/^\d{6}$/.test(otp)) {
                throw new common_1.BadRequestException('Invalid reset code');
            }
            result = await this.authRepository.consumePasswordResetByOtp({
                email: (0, auth_validations_1.normalizeEmail)(dto.email),
                otpHash: (0, auth_validations_1.sha256Hex)(otp),
                now,
            });
        }
        else {
            throw new common_1.BadRequestException('Provide the reset token from the email link, or your email plus the 6-digit code.');
        }
        if (!result) {
            throw new common_1.BadRequestException('Invalid or expired reset');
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
        try {
            await this.emailService.sendPasswordChangedNotice({ to: user.email });
        }
        catch (err) {
            this.logger.warn(`Password-changed notice failed: ${err?.message ?? err}`);
        }
        return { message: 'Password reset successful' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_repository_1.AuthRepository,
        email_service_1.EmailService,
        security_service_1.SecurityService])
], AuthService);
//# sourceMappingURL=auth.service.js.map