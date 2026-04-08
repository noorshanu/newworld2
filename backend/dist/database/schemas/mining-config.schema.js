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
exports.MiningConfigSchema = exports.MiningConfig = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let MiningConfig = class MiningConfig {
};
exports.MiningConfig = MiningConfig;
__decorate([
    (0, mongoose_1.Prop)({
        type: {
            NWC: { type: Number, required: true, default: 1 },
            USDC: { type: Number, required: true, default: 0.0034 },
            BTC: { type: Number, required: true, default: 0.0034 },
        },
        required: true,
        default: () => ({ NWC: 1, USDC: 0.0034, BTC: 0.0034 }),
    }),
    __metadata("design:type", Object)
], MiningConfig.prototype, "perTap", void 0);
exports.MiningConfig = MiningConfig = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], MiningConfig);
exports.MiningConfigSchema = mongoose_1.SchemaFactory.createForClass(MiningConfig);
//# sourceMappingURL=mining-config.schema.js.map