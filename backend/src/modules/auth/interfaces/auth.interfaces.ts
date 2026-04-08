import { Types } from 'mongoose';

export interface JwtAccessPayload {
  typ: 'access';
  sub: string; // userId
  sid: string; // auth device session id
  jti: string;
  deviceId?: string;
  isAdmin?: boolean;
}

export interface JwtRefreshPayload {
  typ: 'refresh';
  sub: string; // userId
  sid: string; // auth device session id
  jti: string;
}

export interface DeviceContext {
  ip: string;
  userAgent?: string;
  deviceId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresInSeconds: number;
  refreshTokenExpiresInSeconds: number;
}

export interface PublicUserProfile {
  id: string;
  email: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  status: string;
  referralCode?: string;
  isAdmin?: boolean;
}

export type UserId = Types.ObjectId | string;

