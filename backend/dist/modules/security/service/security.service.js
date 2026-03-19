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
exports.SecurityService = void 0;
const common_1 = require("@nestjs/common");
const security_event_schema_1 = require("../../../database/schemas/security-event.schema");
const security_repository_1 = require("../repository/security.repository");
let SecurityService = class SecurityService {
    constructor(securityRepository) {
        this.securityRepository = securityRepository;
    }
    async logEvent(input) {
        // Defensive: ensure we always have required fields.
        const type = input.type ?? security_event_schema_1.SecurityEventType.SUSPICIOUS_ACTIVITY;
        await this.securityRepository.create({
            ...input,
            type,
        });
    }
};
exports.SecurityService = SecurityService;
exports.SecurityService = SecurityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [security_repository_1.SecurityRepository])
], SecurityService);
//# sourceMappingURL=security.service.js.map