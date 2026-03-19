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
exports.SecurityEventSchema = exports.SecurityEvent = exports.SecurityEventType = void 0;
const mongoose_1 = require("@nestjs/mongoose");
var SecurityEventType;
(function (SecurityEventType) {
    SecurityEventType["RATE_LIMITED"] = "RATE_LIMITED";
    SecurityEventType["LOGIN_FAILED"] = "LOGIN_FAILED";
    SecurityEventType["SUSPICIOUS_ACTIVITY"] = "SUSPICIOUS_ACTIVITY";
})(SecurityEventType || (exports.SecurityEventType = SecurityEventType = {}));
let SecurityEvent = class SecurityEvent {
};
exports.SecurityEvent = SecurityEvent;
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: SecurityEventType, index: true }),
    __metadata("design:type", String)
], SecurityEvent.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, index: true, required: false }),
    __metadata("design:type", String)
], SecurityEvent.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], SecurityEvent.prototype, "ip", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], SecurityEvent.prototype, "userAgent", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, required: false }),
    __metadata("design:type", Object)
], SecurityEvent.prototype, "metadata", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, required: false }),
    __metadata("design:type", Date)
], SecurityEvent.prototype, "createdAt", void 0);
exports.SecurityEvent = SecurityEvent = __decorate([
    (0, mongoose_1.Schema)({ timestamps: { createdAt: true, updatedAt: false } })
], SecurityEvent);
exports.SecurityEventSchema = mongoose_1.SchemaFactory.createForClass(SecurityEvent);
//# sourceMappingURL=security-event.schema.js.map