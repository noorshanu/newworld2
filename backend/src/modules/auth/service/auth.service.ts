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
import { Inject } from '@nestjs/common';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomBytes, randomUUID } from 'crypto';
import { Types } from 'mongoose';
import { env } from '@common/config/env';
import { SecurityService } from '@modules/security/service/security.service';
import { SecurityEventType } from '@database/schemas/security-event.schema';
import { AuthRepository } from '@modules/auth/repository/auth.repository';
import { EmailService } from '@modules/auth/service/email.service';
import { REDIS_CLIENT } from '@database/redis/redis.module';
import type Redis from 'ioredis';
import {
  decryptTwoFactorSecret,
  verifyGoogleAuthenticatorCode,
} from '@modules/auth/utils/twofa.utils';
import {
  generateVerificationToken,
  normalizeEmail,
  sha256Hex,
} from '@modules/auth/validations/auth.validations';
import {
  AuthForgotPasswordDto,
  AuthLoginDto,
  AuthRegisterDto,
  AuthLogoutDto,
  AuthRefreshDto,
  AuthResetPasswordDto,
  AuthTokenResponseDto,
  AuthVerifyEmailDto,
} from '@modules/auth/dto/auth.dto';
import { DeviceContext, PublicUserProfile, JwtRefreshPayload } from '@modules/auth/interfaces/auth.interfaces';
import { UserStatus } from '@database/schemas/user.schema';

function getClientIp(deviceContext: Partial<DeviceContext>): string {
  return deviceContext.ip ?? '0.0.0.0';
}

function toPublicUserProfile(user: any): PublicUserProfile {
  return {
    id: user._id?.toString?.() ?? String(user._id),
    email: user.email,
    username: user.username,
    avatarUrl: user.avatarUrl,
    status: user.status,
    referralCode: user.referralCode,
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly emailService: EmailService,
    private readonly securityService: SecurityService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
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

    const user = await this.authRepository.createUser({
      email,
      passwordHash,
      referralCode: dto.referralCode,
    });

    const verificationToken = generateVerificationToken();
    const tokenHash = sha256Hex(verificationToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.authRepository.createEmailVerificationToken({
      userId: user._id as Types.ObjectId,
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

    const sid = randomUUID();
    const deviceId = dto.deviceId ?? deviceContext.deviceId ?? randomBytes(16).toString('hex');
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

    // Persist refresh token state in Redis for revocation + rotation.
    await this.redis.set(
      `auth:refresh:${refreshJti}`,
      JSON.stringify({ userId: user._id.toString(), sid, deviceId }),
      'EX',
      env.JWT_REFRESH_TTL_SECONDS,
    );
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
        status: responseUser.status,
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

    const redisKey = `auth:refresh:${payload.jti}`;
    const redisVal = await this.redis.get(redisKey).catch(() => null);
    if (!redisVal) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    await this.redis.del(redisKey);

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

    const redisKey = `auth:refresh:${payload.jti}`;
    const redisVal = await this.redis.get(redisKey);

    if (!redisVal) {
      await this.securityService.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        ip: getClientIp(deviceContext),
        userAgent: deviceContext.userAgent,
        userId: payload.sub,
        metadata: { reason: 'refresh key missing', sid: payload.sid, jti: payload.jti },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    let stored: { userId: string; sid: string; deviceId?: string };
    try {
      stored = JSON.parse(redisVal);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (stored.userId !== payload.sub || stored.sid !== payload.sid) {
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

    await this.redis.del(redisKey).catch(() => null);
    await this.redis.set(
      `auth:refresh:${newRefreshJti}`,
      JSON.stringify({ userId: payload.sub, sid: payload.sid, deviceId: stored.deviceId }),
      'EX',
      env.JWT_REFRESH_TTL_SECONDS,
    );

    await this.authRepository.updateAuthDeviceSessionLastJti({
      userId: new Types.ObjectId(payload.sub),
      sessionId: payload.sid,
      jti: newRefreshJti,
      ip: getClientIp(deviceContext),
      userAgent: deviceContext.userAgent,
    });

    const accessJti = randomUUID();
    const accessToken = jwt.sign(
      {
        typ: 'access',
        sub: payload.sub,
        sid: payload.sid,
        jti: accessJti,
        deviceId: stored.deviceId,
      },
      env.JWT_ACCESS_SECRET,
      {
        expiresIn: env.JWT_ACCESS_TTL_SECONDS,
        issuer: env.JWT_ISSUER,
      },
    );

    const user = await this.authRepository.findUserById(
      new Types.ObjectId(payload.sub),
    );
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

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
        status: responseUser.status,
      },
      deviceId: stored.deviceId,
    };
  }

  async verifyEmail(dto: AuthVerifyEmailDto): Promise<{ message: string }> {
    const tokenHash = sha256Hex(dto.token);
    const now = new Date();

    const result = await this.authRepository.consumeEmailVerificationToken(
      tokenHash,
      now,
    );

    if (!result) {
      throw new BadRequestException('Invalid or expired token');
    }

    const user = await this.authRepository.findUserById(result.userId);
    if (!user) {
      throw new BadRequestException('Invalid token subject');
    }
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('Email is already verified or account is not in verification state');
    }

    await this.authRepository.setEmailVerified({
      userId: result.userId,
      verifiedAt: now,
    });

    return { message: 'Email verified' };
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
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.authRepository.createPasswordResetToken({
      userId: user._id as Types.ObjectId,
      tokenHash,
      expiresAt,
    });

    await this.emailService.sendPasswordReset({
      to: user.email,
      token: resetToken,
    });

    return { message: 'If your email is registered, you will receive a reset link.' };
  }

  async resetPassword(dto: AuthResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = sha256Hex(dto.token);
    const now = new Date();

    const result = await this.authRepository.consumePasswordResetToken(tokenHash, now);
    if (!result) {
      throw new BadRequestException('Invalid or expired token');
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

    return { message: 'Password reset successful' };
  }
}

