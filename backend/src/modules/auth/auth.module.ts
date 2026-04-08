import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import { JwtAuthStrategy } from '@common/auth/jwt.strategy';
import { SecurityModule } from '@modules/security/security.module';
import { AuthController } from '@modules/auth/controller/auth.controller';
import { AuthRepository } from '@modules/auth/repository/auth.repository';
import { AuthService } from '@modules/auth/service/auth.service';
import { EmailService } from '@modules/auth/service/email.service';
import { User, UserSchema } from '@database/schemas/user.schema';
import {
  EmailVerificationToken,
  EmailVerificationTokenSchema,
} from '@database/schemas/email-verification-token.schema';
import {
  PasswordResetToken,
  PasswordResetTokenSchema,
} from '@database/schemas/password-reset-token.schema';
import {
  AuthDeviceSession,
  AuthDeviceSessionSchema,
} from '@database/schemas/auth-device-session.schema';
import {
  RefreshTokenGrant,
  RefreshTokenGrantSchema,
} from '@database/schemas/refresh-token-grant.schema';

@Module({
  imports: [
    SecurityModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      {
        name: EmailVerificationToken.name,
        schema: EmailVerificationTokenSchema,
      },
      {
        name: PasswordResetToken.name,
        schema: PasswordResetTokenSchema,
      },
      { name: AuthDeviceSession.name, schema: AuthDeviceSessionSchema },
      { name: RefreshTokenGrant.name, schema: RefreshTokenGrantSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthRepository, AuthService, EmailService, JwtAuthStrategy, JwtAuthGuard],
  exports: [AuthService, PassportModule, JwtAuthGuard],
})
export class AuthModule {}

