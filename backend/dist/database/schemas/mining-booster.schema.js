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
exports.MiningBoosterSchema = exports.MiningBooster = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let MiningBooster = class MiningBooster {
};
exports.MiningBooster = MiningBooster;
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true, trim: true, maxlength: 80 }),
    __metadata("design:type", String)
], MiningBooster.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 1 }),
    __metadata("design:type", Number)
], MiningBooster.prototype, "bonusPerTap", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 0 }),
    __metadata("design:type", Number)
], MiningBooster.prototype, "cost", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 1 }),
    __metadata("design:type", Number)
], MiningBooster.prototype, "durationHours", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: true, default: true, index: true }),
    __metadata("design:type", Boolean)
], MiningBooster.prototype, "isActive", void 0);
exports.MiningBooster = MiningBooster = __decorate([
    (0, mongoose_1.Schema)({ timestamps: { createdAt: true, updatedAt: true } })
], MiningBooster);
exports.MiningBoosterSchema = mongoose_1.SchemaFactory.createForClass(MiningBooster);
//# sourceMappingURL=mining-booster.schema.js.map