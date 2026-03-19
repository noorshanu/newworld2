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
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class AuthForgotPasswordDto {
  @IsEmail()
  email!: string;
}

export class AuthResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token!: string;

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
    status: string;
  };
  deviceId?: string;
}

