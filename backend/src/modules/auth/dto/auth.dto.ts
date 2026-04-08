import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{10,}$/; // at least 10 chars, 1 letter, 1 number

export class AuthRegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Matches(passwordRegex, {
    message:
      'Password too weak. Use at least 10 characters including a letter and a number.',
  })
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  referralCode?: string;
}

export class AuthLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  // If user has 2FA enabled, client must provide this.
  @IsOptional()
  @IsString()
  @Matches(/^\d{6}$/, { message: 'twoFactorCode must be a 6-digit string' })
  twoFactorCode?: string;

  // Optional client-side stable identifier.
  @IsOptional()
  @IsString()
  @MaxLength(128)
  deviceId?: string;
}

export class AdminSignupDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Matches(passwordRegex, {
    message:
      'Password too weak. Use at least 10 characters including a letter and a number.',
  })
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  displayName?: string;
}

export class AdminLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  deviceId?: string;
}

export class AuthRefreshDto {
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class AuthLogoutDto {
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class AuthVerifyEmailDto {
  /** Long token from the verification link (use this or email + otp). */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  token?: string;

  /** Same email you registered with; required when using otp. */
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Matches(/^\d{6}$/, { message: 'otp must be a 6-digit code' })
  otp?: string;
}

export class AuthForgotPasswordDto {
  @IsEmail()
  email!: string;
}

export class AuthResetPasswordDto {
  /** From the reset link in email. */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  token?: string;

  /** With otp, identifies which account to reset. */
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Matches(/^\d{6}$/, { message: 'otp must be a 6-digit code' })
  otp?: string;

  @IsString()
  @Matches(passwordRegex)
  password!: string;
}

export class AuthTokenResponseDto {
  accessToken!: string;
  refreshToken!: string;
  accessTokenExpiresInSeconds!: number;
  refreshTokenExpiresInSeconds!: number;
  user!: {
    id: string;
    email: string;
    username?: string;
    displayName?: string;
    status: string;
    isAdmin?: boolean;
  };
  deviceId?: string;
}

/** Same tokens as login, plus a short message (used by verify-email). */
export type AuthVerifyEmailResponseDto = AuthTokenResponseDto & { message: string };

