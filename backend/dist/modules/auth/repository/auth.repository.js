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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRepository = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const email_verification_token_schema_1 = require("../../../database/schemas/email-verification-token.schema");
const password_reset_token_schema_1 = require("../../../database/schemas/password-reset-token.schema");
const auth_device_session_schema_1 = require("../../../database/schemas/auth-device-session.schema");
const refresh_token_grant_schema_1 = require("../../../database/schemas/refresh-token-grant.schema");
const user_schema_1 = require("../../../database/schemas/user.schema");
let AuthRepository = class AuthRepository {
    constructor(userModel, emailVerificationTokenModel, passwordResetTokenModel, authDeviceSessionModel, refreshTokenGrantModel) {
        this.userModel = userModel;
        this.emailVerificationTokenModel = emailVerificationTokenModel;
        this.passwordResetTokenModel = passwordResetTokenModel;
        this.authDeviceSessionModel = authDeviceSessionModel;
        this.refreshTokenGrantModel = refreshTokenGrantModel;
    }
    async findUserByEmail(email) {
        return this.userModel.findOne({ email }).exec();
    }
    async findUserById(userId) {
        return this.userModel.findById(userId).exec();
    }
    async createUser(params) {
        // Default is PENDING_VERIFICATION until verify-email.
        const created = await this.userModel.create({
            email: params.email,
            password: params.passwordHash,
            referralCode: params.referralCode,
            displayName: params.displayName,
            isAdmin: params.isAdmin ?? false,
            status: user_schema_1.UserStatus.PENDING_VERIFICATION,
            twoFAEnabled: false,
        });
        return created;
    }
    async activateUser(params) {
        const update = { status: user_schema_1.UserStatus.ACTIVE };
        if (params.emailVerifiedAt)
            update.emailVerifiedAt = params.emailVerifiedAt;
        if (typeof params.isAdmin === 'boolean')
            update.isAdmin = params.isAdmin;
        await this.userModel.updateOne({ _id: params.userId }, { $set: update }).exec();
    }
    async setEmailVerified(params) {
        await this.userModel.updateOne({ _id: params.userId }, { $set: { status: user_schema_1.UserStatus.ACTIVE, emailVerifiedAt: params.verifiedAt } });
    }
    async createEmailVerificationToken(params) {
        await this.emailVerificationTokenModel.create({
            userId: params.userId,
            tokenHash: params.tokenHash,
            otpHash: params.otpHash,
            expiresAt: params.expiresAt,
        });
    }
    async consumeEmailVerificationByToken(tokenHash, now) {
        const doc = await this.emailVerificationTokenModel
            .findOne({
            tokenHash,
            usedAt: { $exists: false },
            expiresAt: { $gt: now },
        })
            .exec();
        if (!doc)
            return null;
        await this.emailVerificationTokenModel.updateOne({ _id: doc._id }, { $set: { usedAt: now } });
        return { userId: doc.userId };
    }
    async consumeEmailVerificationByOtp(params) {
        const user = await this.userModel.findOne({ email: params.email }).exec();
        if (!user || user.status !== user_schema_1.UserStatus.PENDING_VERIFICATION)
            return null;
        const doc = await this.emailVerificationTokenModel
            .findOne({
            userId: user._id,
            otpHash: params.otpHash,
            usedAt: { $exists: false },
            expiresAt: { $gt: params.now },
        })
            .exec();
        if (!doc)
            return null;
        await this.emailVerificationTokenModel.updateOne({ _id: doc._id }, { $set: { usedAt: params.now } });
        return { userId: doc.userId };
    }
    async createPasswordResetToken(params) {
        await this.passwordResetTokenModel.create({
            userId: params.userId,
            tokenHash: params.tokenHash,
            otpHash: params.otpHash,
            expiresAt: params.expiresAt,
        });
    }
    async consumePasswordResetToken(tokenHash, now) {
        const doc = await this.passwordResetTokenModel
            .findOne({ tokenHash, usedAt: { $exists: false }, expiresAt: { $gt: now } })
            .exec();
        if (!doc)
            return null;
        await this.passwordResetTokenModel.updateOne({ _id: doc._id }, { $set: { usedAt: now } });
        return { userId: doc.userId };
    }
    async consumePasswordResetByOtp(params) {
        const user = await this.userModel.findOne({ email: params.email }).exec();
        if (!user)
            return null;
        const doc = await this.passwordResetTokenModel
            .findOne({
            userId: user._id,
            otpHash: params.otpHash,
            usedAt: { $exists: false },
            expiresAt: { $gt: params.now },
        })
            .exec();
        if (!doc)
            return null;
        await this.passwordResetTokenModel.updateOne({ _id: doc._id }, { $set: { usedAt: params.now } });
        return { userId: doc.userId };
    }
    async updatePassword(params) {
        await this.userModel.updateOne({ _id: params.userId }, { $set: { password: params.passwordHash, status: user_schema_1.UserStatus.ACTIVE } });
    }
    async createAuthDeviceSession(params) {
        await this.authDeviceSessionModel.create({
            userId: params.userId,
            sessionId: params.sessionId,
            deviceId: params.deviceId,
            ip: params.ip,
            userAgent: params.userAgent,
            revokedAt: undefined,
        });
    }
    async revokeAuthDeviceSession(params) {
        await this.authDeviceSessionModel.updateOne({ userId: params.userId, sessionId: params.sessionId, revokedAt: { $exists: false } }, { $set: { revokedAt: params.revokedAt } });
    }
    async findAuthDeviceSession(params) {
        return this.authDeviceSessionModel
            .findOne({ userId: params.userId, sessionId: params.sessionId })
            .exec();
    }
    async updateAuthDeviceSessionLastJti(params) {
        const update = { lastJti: params.jti };
        if (params.ip)
            update.ip = params.ip;
        if (params.userAgent)
            update.userAgent = params.userAgent;
        await this.authDeviceSessionModel.updateOne({ userId: params.userId, sessionId: params.sessionId }, { $set: update });
    }
    async createRefreshTokenGrant(params) {
        const expiresAt = new Date(Date.now() + params.ttlSeconds * 1000);
        await this.refreshTokenGrantModel.create({
            jti: params.jti,
            userId: params.userId,
            sid: params.sid,
            deviceId: params.deviceId,
            expiresAt,
        });
    }
    async findRefreshTokenGrant(jti) {
        const now = new Date();
        return this.refreshTokenGrantModel
            .findOne({ jti, expiresAt: { $gt: now } })
            .exec();
    }
    async deleteRefreshTokenGrant(jti) {
        await this.refreshTokenGrantModel.deleteOne({ jti }).exec();
    }
};
exports.AuthRepository = AuthRepository;
exports.AuthRepository = AuthRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(email_verification_token_schema_1.EmailVerificationToken.name)),
    __param(2, (0, mongoose_1.InjectModel)(password_reset_token_schema_1.PasswordResetToken.name)),
    __param(3, (0, mongoose_1.InjectModel)(auth_device_session_schema_1.AuthDeviceSession.name)),
    __param(4, (0, mongoose_1.InjectModel)(refresh_token_grant_schema_1.RefreshTokenGrant.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], AuthRepository);
//# sourceMappingURL=auth.repository.js.map