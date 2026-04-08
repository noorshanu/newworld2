import {
  Injectable,
  HttpException,
  HttpStatus,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { env } from '@common/config/env';
import { normalizeIp } from '@modules/security/validations/security.validations';
import { SecurityService } from '@modules/security/service/security.service';
import { SecurityEventType } from '@database/schemas/security-event.schema';

type Bucket = { count: number; resetAtMs: number };

/** Process-local sliding window counters (no Redis). */
const buckets = new Map<string, Bucket>();

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(private readonly securityService: SecurityService) {}

  private increment(key: string, windowSeconds: number): number {
    const now = Date.now();
    const windowMs = windowSeconds * 1000;
    let b = buckets.get(key);
    if (!b || now >= b.resetAtMs) {
      b = { count: 0, resetAtMs: now + windowMs };
      buckets.set(key, b);
    }
    b.count += 1;
    return b.count;
  }

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const ip = normalizeIp(req.ip ?? req.headers['x-forwarded-for']);
      const userAgent = String(req.headers['user-agent'] ?? '');
      const path = String(req.path ?? req.url ?? '');

      const isRegister = path.endsWith('/register');
      const isLogin = path.endsWith('/login');

      if (!isRegister && !isLogin) {
        return next();
      }

      const limit = isRegister ? env.RATE_LIMIT_REGISTER_LIMIT : env.RATE_LIMIT_LOGIN_LIMIT;
      const windowSeconds = isRegister
        ? env.RATE_LIMIT_REGISTER_WINDOW_SECONDS
        : env.RATE_LIMIT_LOGIN_WINDOW_SECONDS;

      const email = isLogin ? String((req.body as any)?.email ?? '') : '';
      const emailKey = email ? `:${email.toLowerCase()}` : '';

      const ruleKey = `rl:auth:${isRegister ? 'register' : 'login'}:${ip}${emailKey}`;

      const count = this.increment(ruleKey, windowSeconds);

      if (count > limit) {
        await this.securityService.logEvent({
          type: SecurityEventType.RATE_LIMITED,
          ip,
          userAgent,
          metadata: {
            path,
            ruleKey,
            count,
            limit,
            windowSeconds,
          },
        });

        throw new HttpException(
          'Too many requests. Try again later.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      return next();
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      return next();
    }
  }
}
