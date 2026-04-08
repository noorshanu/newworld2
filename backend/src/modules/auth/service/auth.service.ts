import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomBytes, randomUUID } from 'crypto';
import { Types } from 'mongoose';
import { env } from '@common/config/env';
import { SecurityService } from '@modules/security/service/security.service';
import { SecurityEventType } from '@database/schemas/security-event.schema';
import {
  AuthRepository,
  type TokenConsumeResult,
} from '@modules/auth/repository/auth.repository';
import { EmailService } from '@modules/auth/service/email.service';
import {
  decryptTwoFactorSecret,
  verifyGoogleAuthenticatorCode,
} from '@modules/auth/utils/twofa.utils';
import {
  generateEmailOtp,
  generateVerificationToken,
  normalizeEmail,
  sha256Hex,
} from '@modules/auth/validations/auth.validations';
import {
  AdminLoginDto,
  AdminSignupDto,
  AuthForgotPasswordDto,
  AuthLoginDto,
  AuthRegisterDto,
  AuthLogoutDto,
  AuthRefreshDto,
  AuthResetPasswordDto,
  AuthTokenResponseDto,
  AuthVerifyEmailDto,
  AuthVerifyEmailResponseDto,
} from '@modules/auth/dto/auth.dto';
import { DeviceContext, PublicUserProfile, JwtRefreshPayload } from '@modules/auth/interfaces/auth.interfaces';
import { UserDocument, UserStatus } from '@database/schemas/user.schema';

function getClientIp(deviceContext: Partial<DeviceContext>): string {
  return deviceContext.ip ?? '0.0.0.0';
}

function toPublicUserProfile(user: any): PublicUserProfile {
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

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly emailService: EmailService,
    private readonly securityService: SecurityService,
  ) {}

  async register(
    dto: AuthRegisterDto,
    deviceContext: Partial<DeviceContext>,
  ): Promise<{ message: string }> {
    const email = normalizeEmail(dto.email);

    const existing = await this.authRepository.findUserByEmail(email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    const adminEmails = (env.ADMIN_EMAILS ?? '')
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

    const verificationToken = generateVerificationToken();
    const tokenHash = sha256Hex(verificationToken);
    const otp = generateEmailOtp();
    const otpHash = sha256Hex(otp);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.authRepository.createEmailVerificationToken({
      userId: user._id as Types.ObjectId,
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

  async login(dto: AuthLoginDto, deviceContext: Partial<DeviceContext>): Promise<AuthTokenResponseDto> {
    const email = normalizeEmail(dto.email);

    const user = await this.authRepository.findUserByEmail(email);
    // Generic failure response.
    if (!user) {
      await this.securityService.logEvent({
        type: SecurityEventType.LOGIN_FAILED,
        ip: getClientIp(deviceContext),
        userAgent: deviceContext.userAgent,
        metadata: { email },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordOk = await bcrypt.compare(dto.password, user.password);
    if (!passwordOk) {
      await this.securityService.logEvent({
        type: SecurityEventType.LOGIN_FAILED,
        userId: user._id?.toString?.(),
        ip: getClientIp(deviceContext),
        userAgent: deviceContext.userAgent,
        metadata: { email },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status === UserStatus.PENDING_VERIFICATION) {
      throw new ForbiddenException('Email verification required');
    }
    if (user.status === UserStatus.SUSPENDED || user.status === UserStatus.BLOCKED) {
      throw new ForbiddenException('Account is disabled');
    }

    if (user.twoFAEnabled) {
      if (!dto.twoFactorCode) {
        throw new BadRequestException('twoFactorCode is required');
      }
      if (!user.twoFASecretEncrypted) {
        throw new InternalServerErrorException('2FA is enabled but the secret is missing');
      }

      let secretPlain: string;
      try {
        secretPlain = decryptTwoFactorSecret(user.twoFASecretEncrypted);
      } catch {
        throw new InternalServerErrorException('2FA secret decryption failed');
      }

      const ok = await verifyGoogleAuthenticatorCode({
        code: dto.twoFactorCode,
        secret: secretPlain,
      });

      if (!ok) {
        await this.securityService.logEvent({
          type: SecurityEventType.LOGIN_FAILED,
          userId: user._id?.toString?.(),
          ip: getClientIp(deviceContext),
          userAgent: deviceContext.userAgent,
          metadata: { email, twoFactorCode: 'provided' },
        });
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    return this.createSessionAndTokens(user, deviceContext, dto.deviceId);
  }

  async adminSignup(
    dto: AdminSignupDto,
    deviceContext: Partial<DeviceContext>,
  ): Promise<AuthTokenResponseDto> {
    const email = normalizeEmail(dto.email);
    const existing = await this.authRepository.findUserByEmail(email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.authRepository.createUser({
      email,
      passwordHash,
      displayName: dto.displayName?.trim(),
      isAdmin: true,
    });
    await this.authRepository.activateUser({
      userId: user._id as Types.ObjectId,
      emailVerifiedAt: new Date(),
      isAdmin: true,
    });
    const activeUser = await this.authRepository.findUserById(user._id as Types.ObjectId);
    if (!activeUser) throw new InternalServerErrorException('Failed to create admin user');
    return this.createSessionAndTokens(activeUser, deviceContext);
  }

  async adminLogin(
    dto: AdminLoginDto,
    deviceContext: Partial<DeviceContext>,
  ): Promise<AuthTokenResponseDto> {
    const email = normalizeEmail(dto.email);
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const passwordOk = await bcrypt.compare(dto.password, user.password);
    if (!passwordOk) throw new UnauthorizedException('Invalid credentials');
    if (!user.isAdmin) throw new ForbiddenException('Admin access required');
    if (user.status !== UserStatus.ACTIVE) throw new ForbiddenException('Account is disabled');
    return this.createSessionAndTokens(user, deviceContext, dto.deviceId);
  }

  /** Creates device session, refresh grant, and JWT pair (used after login and email verification). */
  private async createSessionAndTokens(
    user: UserDocument,
    deviceContext: Partial<DeviceContext>,
    explicitDeviceId?: string,
  ): Promise<AuthTokenResponseDto> {
    const sid = randomUUID();
    const deviceId = explicitDeviceId ?? deviceContext.deviceId ?? randomBytes(16).toString('hex');
    const ip = getClientIp(deviceContext);
    const userAgent = deviceContext.userAgent;

    await this.authRepository.createAuthDeviceSession({
      userId: user._id as Types.ObjectId,
      sessionId: sid,
      deviceId,
      ip,
      userAgent,
    });

    const accessJti = randomUUID();
    const accessToken = jwt.sign(
      {
        typ: 'access',
        sub: user._id.toString(),
        sid,
        jti: accessJti,
        deviceId,
        isAdmin: Boolean(user.isAdmin),
      },
      env.JWT_ACCESS_SECRET,
      {
        expiresIn: env.JWT_ACCESS_TTL_SECONDS,
        issuer: env.JWT_ISSUER,
      },
    );

    const refreshJti = randomUUID();
    const refreshToken = jwt.sign(
      {
        typ: 'refresh',
        sub: user._id.toString(),
        sid,
        jti: refreshJti,
      },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_TTL_SECONDS,
        issuer: env.JWT_ISSUER,
      },
    );

    await this.authRepository.createRefreshTokenGrant({
      jti: refreshJti,
      userId: user._id as Types.ObjectId,
      sid,
      deviceId,
      ttlSeconds: env.JWT_REFRESH_TTL_SECONDS,
    });
    await this.authRepository.updateAuthDeviceSessionLastJti({
      userId: user._id as Types.ObjectId,
      sessionId: sid,
      jti: refreshJti,
    });

    const responseUser = toPublicUserProfile(user);
    return {
      accessToken,
      refreshToken,
      accessTokenExpiresInSeconds: env.JWT_ACCESS_TTL_SECONDS,
      refreshTokenExpiresInSeconds: env.JWT_REFRESH_TTL_SECONDS,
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

  async logout(dto: AuthLogoutDto, deviceContext: Partial<DeviceContext>): Promise<{ message: string }> {
    let payload: JwtRefreshPayload;
    try {
      payload = jwt.verify(dto.refreshToken, env.JWT_REFRESH_SECRET, {
        issuer: env.JWT_ISSUER,
      }) as JwtRefreshPayload;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload?.sub || payload.typ !== 'refresh' || !payload.sid || !payload.jti) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const grant = await this.authRepository.findRefreshTokenGrant(payload.jti);
    if (!grant) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    await this.authRepository.deleteRefreshTokenGrant(payload.jti);

    await this.authRepository.revokeAuthDeviceSession({
      userId: new Types.ObjectId(payload.sub),
      sessionId: payload.sid,
      revokedAt: new Date(),
    });

    return { message: 'Logged out' };
  }

  async refresh(dto: AuthRefreshDto, deviceContext: Partial<DeviceContext>): Promise<AuthTokenResponseDto> {
    let payload: JwtRefreshPayload;
    try {
      payload = jwt.verify(dto.refreshToken, env.JWT_REFRESH_SECRET, {
        issuer: env.JWT_ISSUER,
      }) as JwtRefreshPayload;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (!payload?.sub || payload.typ !== 'refresh' || !payload.sid || !payload.jti) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const session = await this.authRepository.findAuthDeviceSession({
      userId: new Types.ObjectId(payload.sub),
      sessionId: payload.sid,
    });

    if (!session || session.revokedAt) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    // Enforce rotation correctness: the presented token must be the latest one.
    if (session.lastJti && session.lastJti !== payload.jti) {
      await this.securityService.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        ip: getClientIp(deviceContext),
        userAgent: deviceContext.userAgent,
        userId: payload.sub,
        metadata: { reason: 'refresh jti mismatch', sid: payload.sid, jti: payload.jti },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    const grant = await this.authRepository.findRefreshTokenGrant(payload.jti);

    if (!grant) {
      await this.securityService.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        ip: getClientIp(deviceContext),
        userAgent: deviceContext.userAgent,
        userId: payload.sub,
        metadata: { reason: 'refresh grant missing', sid: payload.sid, jti: payload.jti },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (grant.userId.toString() !== payload.sub || grant.sid !== payload.sid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Rotate refresh token (jti).
    const newRefreshJti = randomUUID();
    const newRefreshToken = jwt.sign(
      {
        typ: 'refresh',
        sub: payload.sub,
        sid: payload.sid,
        jti: newRefreshJti,
      },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_TTL_SECONDS,
        issuer: env.JWT_ISSUER,
      },
    );

    await this.authRepository.deleteRefreshTokenGrant(payload.jti).catch(() => null);
    await this.authRepository.createRefreshTokenGrant({
      jti: newRefreshJti,
      userId: new Types.ObjectId(payload.sub),
      sid: payload.sid,
      deviceId: grant.deviceId,
      ttlSeconds: env.JWT_REFRESH_TTL_SECONDS,
    });

    await this.authRepository.updateAuthDeviceSessionLastJti({
      userId: new Types.ObjectId(payload.sub),
      sessionId: payload.sid,
      jti: newRefreshJti,
      ip: getClientIp(deviceContext),
      userAgent: deviceContext.userAgent,
    });

    const user = await this.authRepository.findUserById(
      new Types.ObjectId(payload.sub),
    );
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    const accessJti = randomUUID();
    const accessToken = jwt.sign(
      {
        typ: 'access',
        sub: payload.sub,
        sid: payload.sid,
        jti: accessJti,
        deviceId: grant.deviceId,
        isAdmin: Boolean(user.isAdmin),
      },
      env.JWT_ACCESS_SECRET,
      {
        expiresIn: env.JWT_ACCESS_TTL_SECONDS,
        issuer: env.JWT_ISSUER,
      },
    );

    const responseUser = toPublicUserProfile(user);
    return {
      accessToken,
      refreshToken: newRefreshToken,
      accessTokenExpiresInSeconds: env.JWT_ACCESS_TTL_SECONDS,
      refreshTokenExpiresInSeconds: env.JWT_REFRESH_TTL_SECONDS,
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

  async verifyEmail(
    dto: AuthVerifyEmailDto,
    deviceContext: Partial<DeviceContext>,
  ): Promise<AuthVerifyEmailResponseDto> {
    const now = new Date();
    const token = dto.token?.trim();
    const otp = dto.otp?.trim();
    const email = dto.email ? normalizeEmail(dto.email) : undefined;

    let result: TokenConsumeResult = null;

    if (token) {
      result = await this.authRepository.consumeEmailVerificationByToken(sha256Hex(token), now);
    } else if (otp && email) {
      if (!/^\d{6}$/.test(otp)) {
        throw new BadRequestException('Invalid verification code');
      }
      result = await this.authRepository.consumeEmailVerificationByOtp({
        email,
        otpHash: sha256Hex(otp),
        now,
      });
    } else {
      throw new BadRequestException(
        'Provide the verification token from your email link, or your email plus the 6-digit code.',
      );
    }

    if (!result) {
      throw new BadRequestException('Invalid or expired verification');
    }

    const user = await this.authRepository.findUserById(result.userId);
    if (!user) {
      throw new BadRequestException('Invalid verification subject');
    }
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('Email is already verified or account is not in verification state');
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
    } catch (err) {
      this.logger.warn(`Welcome email failed: ${(err as Error)?.message ?? err}`);
    }

    const activeUser = await this.authRepository.findUserById(result.userId);
    if (!activeUser) {
      throw new InternalServerErrorException('User missing after verification');
    }

    const tokens = await this.createSessionAndTokens(activeUser, deviceContext);
    return {
      message: 'Email verified',
      ...tokens,
    };
  }

  async forgotPassword(dto: AuthForgotPasswordDto): Promise<{ message: string }> {
    const email = normalizeEmail(dto.email);
    const user = await this.authRepository.findUserByEmail(email);

    // Prevent user enumeration.
    if (!user) {
      return { message: 'If your email is registered, you will receive a reset link.' };
    }

    const resetToken = generateVerificationToken();
    const tokenHash = sha256Hex(resetToken);
    const otp = generateEmailOtp();
    const otpHash = sha256Hex(otp);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.authRepository.createPasswordResetToken({
      userId: user._id as Types.ObjectId,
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

  async resetPassword(dto: AuthResetPasswordDto): Promise<{ message: string }> {
    const now = new Date();
    const token = dto.token?.trim();

    let result: TokenConsumeResult = null;

    if (token) {
      result = await this.authRepository.consumePasswordResetToken(sha256Hex(token), now);
    } else if (dto.email?.trim() && dto.otp) {
      const otp = dto.otp.trim();
      if (!/^\d{6}$/.test(otp)) {
        throw new BadRequestException('Invalid reset code');
      }
      result = await this.authRepository.consumePasswordResetByOtp({
        email: normalizeEmail(dto.email),
        otpHash: sha256Hex(otp),
        now,
      });
    } else {
      throw new BadRequestException(
        'Provide the reset token from the email link, or your email plus the 6-digit code.',
      );
    }

    if (!result) {
      throw new BadRequestException('Invalid or expired reset');
    }

    const user = await this.authRepository.findUserById(result.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.status === UserStatus.BLOCKED || user.status === UserStatus.SUSPENDED) {
      throw new ForbiddenException('Account is disabled');
    }

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    await this.authRepository.updatePassword({
      userId: result.userId,
      passwordHash,
    });

    try {
      await this.emailService.sendPasswordChangedNotice({ to: user.email });
    } catch (err) {
      this.logger.warn(`Password-changed notice failed: ${(err as Error)?.message ?? err}`);
    }

    return { message: 'Password reset successful' };
  }
}

