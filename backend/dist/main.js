"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const helmet_1 = __importDefault(require("helmet"));
const app_module_1 = require("./app.module");
const env_1 = require("./common/config/env");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const request_logging_interceptor_1 = require("./common/interceptors/request-logging.interceptor");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { logger: new common_1.Logger() });
    // Express-specific setting; Nest typing may not expose `set()` on INestApplication.
    app.set?.('trust proxy', 1);
    app.enableCors({
        origin: true,
        credentials: true,
    });
    app.use((0, helmet_1.default)());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    app.useGlobalInterceptors(new request_logging_interceptor_1.RequestLoggingInterceptor());
    app.enableShutdownHooks();
    await app.listen(env_1.env.PORT);
    common_1.Logger.log(`NEWWORLDCHAT V3 backend listening on port ${env_1.env.PORT}`);
}
bootstrap();
//# sourceMappingURL=main.js.map