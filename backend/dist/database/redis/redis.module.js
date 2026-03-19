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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var RedisClientProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisModule = exports.REDIS_CLIENT = void 0;
const common_1 = require("@nestjs/common");
const env_1 = require("../../common/config/env");
const ioredis_1 = __importDefault(require("ioredis"));
exports.REDIS_CLIENT = 'REDIS_CLIENT';
let RedisClientProvider = RedisClientProvider_1 = class RedisClientProvider {
    constructor() {
        this.logger = new common_1.Logger(RedisClientProvider_1.name);
        this.client = new ioredis_1.default({
            host: env_1.env.REDIS_HOST,
            port: env_1.env.REDIS_PORT,
            password: env_1.env.REDIS_PASSWORD || undefined,
            // Leave tls disabled unless you explicitly add it later.
            maxRetriesPerRequest: null,
        });
        this.client.on('error', (err) => {
            this.logger.warn(`Redis error: ${err?.message ?? String(err)}`);
        });
    }
    async onModuleDestroy() {
        try {
            await this.client.quit();
        }
        catch {
            // ignore
        }
    }
};
RedisClientProvider = RedisClientProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], RedisClientProvider);
let RedisModule = class RedisModule {
};
exports.RedisModule = RedisModule;
exports.RedisModule = RedisModule = __decorate([
    (0, common_1.Module)({
        providers: [
            RedisClientProvider,
            {
                provide: exports.REDIS_CLIENT,
                useFactory: (provider) => provider.client,
                inject: [RedisClientProvider],
            },
        ],
        exports: [exports.REDIS_CLIENT],
    })
], RedisModule);
//# sourceMappingURL=redis.module.js.map