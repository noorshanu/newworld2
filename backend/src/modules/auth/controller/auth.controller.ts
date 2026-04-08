import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '@modules/auth/service/auth.service';
import {
  AdminLoginDto,
  AdminSignupDto,
  AuthForgotPasswordDto,
  AuthLoginDto,
  AuthLogoutDto,
  AuthRegisterDto,
  AuthRefreshDto,
  AuthResetPasswordDto,
  AuthTokenResponseDto,
  AuthVerifyEmailDto,
  AuthVerifyEmailResponseDto,
} from '@modules/auth/dto/auth.dto';
import { DeviceContext } from '@modules/auth/interfaces/auth.interfaces';

function getDeviceContext(req: Request): Partial<DeviceContext> {
  const ip = req.ip || String(req.headers['x-forwarded-for'] ?? '0.0.0.0');
  const userAgent = String(req.headers['user-agent'] ?? '');
  const deviceId = String(req.headers['x-device-id'] ?? '');
  return {
    ip: ip,
    userAgent,
    deviceId: deviceId || undefined,
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(201)
  register(@Body() dto: AuthRegisterDto, @Req() req: Request) {
    return this.authService.register(dto, getDeviceContext(req));
  }

  @Post('login')
  async login(@Body() dto: AuthLoginDto, @Req() req: Request): Promise<AuthTokenResponseDto> {
    return this.authService.login(dto, getDeviceContext(req));
  }

  @Post('admin/signup')
  @HttpCode(201)
  adminSignup(@Body() dto: AdminSignupDto, @Req() req: Request): Promise<AuthTokenResponseDto> {
    return this.authService.adminSignup(dto, getDeviceContext(req));
  }

  @Post('admin/login')
  @HttpCode(200)
  adminLogin(@Body() dto: AdminLoginDto, @Req() req: Request): Promise<AuthTokenResponseDto> {
    return this.authService.adminLogin(dto, getDeviceContext(req));
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Body() dto: AuthLogoutDto, @Req() req: Request) {
    return this.authService.logout(dto, getDeviceContext(req));
  }

  @Post('refresh')
  async refresh(@Body() dto: AuthRefreshDto, @Req() req: Request) {
    return this.authService.refresh(dto, getDeviceContext(req));
  }

  @Post('verify-email')
  @HttpCode(200)
  verifyEmail(
    @Body() dto: AuthVerifyEmailDto,
    @Req() req: Request,
  ): Promise<AuthVerifyEmailResponseDto> {
    return this.authService.verifyEmail(dto, getDeviceContext(req));
  }

  @Post('forgot-password')
  @HttpCode(200)
  forgotPassword(@Body() dto: AuthForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: AuthResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}

