"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitMiddleware = void 0;
const common_1 = require("@nestjs/common");
const env_1 = require("../../../common/config/env");
const security_validations_1 = require("../validations/security.validations");
const security_service_1 = require("../service/security.service");
const security_event_schema_1 = require("../../../database/schemas/security-event.schema");
/** Process-local sliding window counters (no Redis). */
const buckets = new Map();
let RateLimitMiddleware = class RateLimitMiddleware {
    constructor(securityService) {
        this.securityService = securityService;
    }
    increment(key, windowSeconds) {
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
    async use(req, res, next) {
        try {
            const ip = (0, security_validations_1.normalizeIp)(req.ip ?? req.headers['x-forwarded-for']);
            const userAgent = String(req.headers['user-agent'] ?? '');
            const path = String(req.path ?? req.url ?? '');
            const isRegister = path.endsWith('/register');
            const isLogin = path.endsWith('/login');
            if (!isRegister && !isLogin) {
                return next();
            }
            const limit = isRegister ? env_1.env.RATE_LIMIT_REGISTER_LIMIT : env_1.env.RATE_LIMIT_LOGIN_LIMIT;
            const windowSeconds = isRegister
                ? env_1.env.RATE_LIMIT_REGISTER_WINDOW_SECONDS
                : env_1.env.RATE_LIMIT_LOGIN_WINDOW_SECONDS;
            const email = isLogin ? String(req.body?.email ?? '') : '';
            const emailKey = email ? `:${email.toLowerCase()}` : '';
            const ruleKey = `rl:auth:${isRegister ? 'register' : 'login'}:${ip}${emailKey}`;
            const count = this.increment(ruleKey, windowSeconds);
            if (count > limit) {
                await this.securityService.logEvent({
                    type: security_event_schema_1.SecurityEventType.RATE_LIMITED,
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
                throw new common_1.HttpException('Too many requests. Try again later.', common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
            return next();
        }
        catch (err) {
            if (err instanceof common_1.HttpException) {
                throw err;
            }
            return next();
        }
    }
};
exports.RateLimitMiddleware = RateLimitMiddleware;
exports.RateLimitMiddleware = RateLimitMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [security_service_1.SecurityService])
], RateLimitMiddleware);
//# sourceMappingURL=rate-limit.middleware.js.map