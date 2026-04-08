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
// Use UTC process timezone to avoid locale-dependent drift in logs/date rendering.
process.env.TZ = 'UTC';
async function bootstrap() {
    const verboseBoot = process.env.NEST_DEBUG === '1';
    const logLevels = verboseBoot
        ? ['error', 'warn', 'log', 'debug', 'verbose']
        : ['error', 'warn'];
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: logLevels,
    });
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
    if (verboseBoot) {
        common_1.Logger.log(`API ready · http://localhost:${env_1.env.PORT}`);
    }
    else {
        // One line; Nest `log` level is off in quiet mode (no route-map spam).
        console.log(`API · http://localhost:${env_1.env.PORT}`);
    }
}
bootstrap();
//# sourceMappingURL=main.js.map