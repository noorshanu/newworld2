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
exports.StakingPlanSchema = exports.StakingPlan = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let StakingPlan = class StakingPlan {
};
exports.StakingPlan = StakingPlan;
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true, trim: true, maxlength: 80 }),
    __metadata("design:type", String)
], StakingPlan.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true, enum: ['NWC', 'USDC', 'BTC'] }),
    __metadata("design:type", String)
], StakingPlan.prototype, "asset", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 1 }),
    __metadata("design:type", Number)
], StakingPlan.prototype, "durationDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 0 }),
    __metadata("design:type", Number)
], StakingPlan.prototype, "apy", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], StakingPlan.prototype, "minAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: true, default: true }),
    __metadata("design:type", Boolean)
], StakingPlan.prototype, "isActive", void 0);
exports.StakingPlan = StakingPlan = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], StakingPlan);
exports.StakingPlanSchema = mongoose_1.SchemaFactory.createForClass(StakingPlan);
//# sourceMappingURL=staking-plan.schema.js.map