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
  }): Promise<UserDocument> {
    // Default is PENDING_VERIFICATION until verify-email.
    const created = await this.userModel.create({
      email: params.email,
      password: params.passwordHash,
      referralCode: params.referralCode,
      status: UserStatus.PENDING_VERIFICATION,
      twoFAEnabled: false,
    });
    return created;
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
    expiresAt: Date;
  }): Promise<void> {
    await this.emailVerificationTokenModel.create({
      userId: params.userId,
      tokenHash: params.tokenHash,
      expiresAt: params.expiresAt,
    });
  }

  async consumeEmailVerificationToken(tokenHash: string, now: Date): Promise<TokenConsumeResult> {
    const doc = await this.emailVerificationTokenModel
      .findOne({ tokenHash, usedAt: { $exists: false }, expiresAt: { $gt: now } })
      .exec();

    if (!doc) return null;
    await this.emailVerificationTokenModel.updateOne(
      { _id: doc._id },
      { $set: { usedAt: now } },
    );
    return { userId: doc.userId };
  }

  async createPasswordResetToken(params: {
    userId: Types.ObjectId;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.passwordResetTokenModel.create({
      userId: params.userId,
      tokenHash: params.tokenHash,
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
}

