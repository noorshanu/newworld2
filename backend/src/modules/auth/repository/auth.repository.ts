import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  EmailVerificationToken,
  EmailVerificationTokenDocument,
} from '@database/schemas/email-verification-token.schema';
import {
  PasswordResetToken,
  PasswordResetTokenDocument,
} from '@database/schemas/password-reset-token.schema';
import {
  AuthDeviceSession,
  AuthDeviceSessionDocument,
} from '@database/schemas/auth-device-session.schema';
import {
  RefreshTokenGrant,
  RefreshTokenGrantDocument,
} from '@database/schemas/refresh-token-grant.schema';
import { User, UserDocument, UserStatus } from '@database/schemas/user.schema';

export type TokenConsumeResult = { userId: Types.ObjectId } | null;

@Injectable()
export class AuthRepository {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(EmailVerificationToken.name)
    private readonly emailVerificationTokenModel: Model<EmailVerificationTokenDocument>,
    @InjectModel(PasswordResetToken.name)
    private readonly passwordResetTokenModel: Model<PasswordResetTokenDocument>,
    @InjectModel(AuthDeviceSession.name)
    private readonly authDeviceSessionModel: Model<AuthDeviceSessionDocument>,
    @InjectModel(RefreshTokenGrant.name)
    private readonly refreshTokenGrantModel: Model<RefreshTokenGrantDocument>,
  ) {}

  async findUserByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findUserById(userId: Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(userId).exec();
  }

  async createUser(params: {
    email: string;
    passwordHash: string;
    referralCode?: string;
    displayName?: string;
    isAdmin?: boolean;
  }): Promise<UserDocument> {
    // Default is PENDING_VERIFICATION until verify-email.
    const created = await this.userModel.create({
      email: params.email,
      password: params.passwordHash,
      referralCode: params.referralCode,
      displayName: params.displayName,
      isAdmin: params.isAdmin ?? false,
      status: UserStatus.PENDING_VERIFICATION,
      twoFAEnabled: false,
    });
    return created;
  }

  async activateUser(params: {
    userId: Types.ObjectId;
    emailVerifiedAt?: Date;
    isAdmin?: boolean;
  }): Promise<void> {
    const update: Record<string, unknown> = { status: UserStatus.ACTIVE };
    if (params.emailVerifiedAt) update.emailVerifiedAt = params.emailVerifiedAt;
    if (typeof params.isAdmin === 'boolean') update.isAdmin = params.isAdmin;
    await this.userModel.updateOne({ _id: params.userId }, { $set: update }).exec();
  }

  async setEmailVerified(params: {
    userId: Types.ObjectId;
    verifiedAt: Date;
  }): Promise<void> {
    await this.userModel.updateOne(
      { _id: params.userId },
      { $set: { status: UserStatus.ACTIVE, emailVerifiedAt: params.verifiedAt } },
    );
  }

  async createEmailVerificationToken(params: {
    userId: Types.ObjectId;
    tokenHash: string;
    otpHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.emailVerificationTokenModel.create({
      userId: params.userId,
      tokenHash: params.tokenHash,
      otpHash: params.otpHash,
      expiresAt: params.expiresAt,
    });
  }

  async consumeEmailVerificationByToken(tokenHash: string, now: Date): Promise<TokenConsumeResult> {
    const doc = await this.emailVerificationTokenModel
      .findOne({
        tokenHash,
        usedAt: { $exists: false },
        expiresAt: { $gt: now },
      })
      .exec();

    if (!doc) return null;
    await this.emailVerificationTokenModel.updateOne(
      { _id: doc._id },
      { $set: { usedAt: now } },
    );
    return { userId: doc.userId };
  }

  async consumeEmailVerificationByOtp(params: {
    email: string;
    otpHash: string;
    now: Date;
  }): Promise<TokenConsumeResult> {
    const user = await this.userModel.findOne({ email: params.email }).exec();
    if (!user || user.status !== UserStatus.PENDING_VERIFICATION) return null;

    const doc = await this.emailVerificationTokenModel
      .findOne({
        userId: user._id,
        otpHash: params.otpHash,
        usedAt: { $exists: false },
        expiresAt: { $gt: params.now },
      })
      .exec();

    if (!doc) return null;
    await this.emailVerificationTokenModel.updateOne(
      { _id: doc._id },
      { $set: { usedAt: params.now } },
    );
    return { userId: doc.userId };
  }

  async createPasswordResetToken(params: {
    userId: Types.ObjectId;
    tokenHash: string;
    otpHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.passwordResetTokenModel.create({
      userId: params.userId,
      tokenHash: params.tokenHash,
      otpHash: params.otpHash,
      expiresAt: params.expiresAt,
    });
  }

  async consumePasswordResetToken(
    tokenHash: string,
    now: Date,
  ): Promise<TokenConsumeResult> {
    const doc = await this.passwordResetTokenModel
      .findOne({ tokenHash, usedAt: { $exists: false }, expiresAt: { $gt: now } })
      .exec();

    if (!doc) return null;
    await this.passwordResetTokenModel.updateOne(
      { _id: doc._id },
      { $set: { usedAt: now } },
    );
    return { userId: doc.userId };
  }

  async consumePasswordResetByOtp(params: {
    email: string;
    otpHash: string;
    now: Date;
  }): Promise<TokenConsumeResult> {
    const user = await this.userModel.findOne({ email: params.email }).exec();
    if (!user) return null;

    const doc = await this.passwordResetTokenModel
      .findOne({
        userId: user._id,
        otpHash: params.otpHash,
        usedAt: { $exists: false },
        expiresAt: { $gt: params.now },
      })
      .exec();

    if (!doc) return null;
    await this.passwordResetTokenModel.updateOne(
      { _id: doc._id },
      { $set: { usedAt: params.now } },
    );
    return { userId: doc.userId };
  }

  async updatePassword(params: {
    userId: Types.ObjectId;
    passwordHash: string;
  }): Promise<void> {
    await this.userModel.updateOne(
      { _id: params.userId },
      { $set: { password: params.passwordHash, status: UserStatus.ACTIVE } },
    );
  }

  async createAuthDeviceSession(params: {
    userId: Types.ObjectId;
    sessionId: string;
    deviceId?: string;
    ip: string;
    userAgent?: string;
  }): Promise<void> {
    await this.authDeviceSessionModel.create({
      userId: params.userId,
      sessionId: params.sessionId,
      deviceId: params.deviceId,
      ip: params.ip,
      userAgent: params.userAgent,
      revokedAt: undefined,
    });
  }

  async revokeAuthDeviceSession(params: {
    userId: Types.ObjectId;
    sessionId: string;
    revokedAt: Date;
  }): Promise<void> {
    await this.authDeviceSessionModel.updateOne(
      { userId: params.userId, sessionId: params.sessionId, revokedAt: { $exists: false } },
      { $set: { revokedAt: params.revokedAt } },
    );
  }

  async findAuthDeviceSession(params: {
    userId: Types.ObjectId;
    sessionId: string;
  }): Promise<AuthDeviceSessionDocument | null> {
    return this.authDeviceSessionModel
      .findOne({ userId: params.userId, sessionId: params.sessionId })
      .exec();
  }

  async updateAuthDeviceSessionLastJti(params: {
    userId: Types.ObjectId;
    sessionId: string;
    jti: string;
    ip?: string;
    userAgent?: string;
  }): Promise<void> {
    const update: Record<string, unknown> = { lastJti: params.jti };
    if (params.ip) update.ip = params.ip;
    if (params.userAgent) update.userAgent = params.userAgent;

    await this.authDeviceSessionModel.updateOne(
      { userId: params.userId, sessionId: params.sessionId },
      { $set: update },
    );
  }

  async createRefreshTokenGrant(params: {
    jti: string;
    userId: Types.ObjectId;
    sid: string;
    deviceId?: string;
    ttlSeconds: number;
  }): Promise<void> {
    const expiresAt = new Date(Date.now() + params.ttlSeconds * 1000);
    await this.refreshTokenGrantModel.create({
      jti: params.jti,
      userId: params.userId,
      sid: params.sid,
      deviceId: params.deviceId,
      expiresAt,
    });
  }

  async findRefreshTokenGrant(jti: string): Promise<RefreshTokenGrantDocument | null> {
    const now = new Date();
    return this.refreshTokenGrantModel
      .findOne({ jti, expiresAt: { $gt: now } })
      .exec();
  }

  async deleteRefreshTokenGrant(jti: string): Promise<void> {
    await this.refreshTokenGrantModel.deleteOne({ jti }).exec();
  }
}

