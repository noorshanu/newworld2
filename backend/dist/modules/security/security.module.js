"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const security_event_schema_1 = require("../../database/schemas/security-event.schema");
const security_controller_1 = require("./controller/security.controller");
const security_service_1 = require("./service/security.service");
const security_repository_1 = require("./repository/security.repository");
const rate_limit_middleware_1 = require("./middleware/rate-limit.middleware");
let SecurityModule = class SecurityModule {
    configure(consumer) {
        consumer
            .apply(rate_limit_middleware_1.RateLimitMiddleware)
            .forRoutes({ path: 'auth/register', method: common_1.RequestMethod.POST }, { path: 'auth/login', method: common_1.RequestMethod.POST });
    }
};
exports.SecurityModule = SecurityModule;
exports.SecurityModule = SecurityModule = __decorate([
    (0, common_1.Module)({
        imports: [mongoose_1.MongooseModule.forFeature([{ name: security_event_schema_1.SecurityEvent.name, schema: security_event_schema_1.SecurityEventSchema }])],
        controllers: [security_controller_1.SecurityController],
        providers: [security_repository_1.SecurityRepository, security_service_1.SecurityService, rate_limit_middleware_1.RateLimitMiddleware],
        exports: [security_service_1.SecurityService],
    })
], SecurityModule);
//# sourceMappingURL=security.module.js.map