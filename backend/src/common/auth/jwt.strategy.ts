import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { env } from '@common/config/env';
import type { JwtAccessPayload } from '@modules/auth/interfaces/auth.interfaces';

@Injectable()
export class JwtAuthStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: env.JWT_ACCESS_SECRET,
      issuer: env.JWT_ISSUER,
    });
  }

  validate(payload: JwtAccessPayload) {
    if (payload.typ !== 'access' || !payload.sub) {
      return false;
    }
    return {
      userId: payload.sub,
      sid: payload.sid,
      jti: payload.jti,
      isAdmin: Boolean(payload.isAdmin),
    };
  }
}
