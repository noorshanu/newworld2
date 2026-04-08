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
exports.UpdateMiningRankTierDto = exports.CreateMiningRankTierDto = exports.UpdateMiningBoosterDto = exports.CreateMiningBoosterDto = exports.BridgeMiningTokenDto = exports.UpdateMiningPerTapConfigDto = exports.SaveMiningStateDto = exports.MiningTokenBalancesDto = void 0;
const class_validator_1 = require("class-validator");
const class_validator_2 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class MiningTokenBalancesDto {
}
exports.MiningTokenBalancesDto = MiningTokenBalancesDto;
__decorate([
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], MiningTokenBalancesDto.prototype, "NWC", void 0);
__decorate([
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], MiningTokenBalancesDto.prototype, "USDC", void 0);
__decorate([
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], MiningTokenBalancesDto.prototype, "BTC", void 0);
class SaveMiningStateDto {
}
exports.SaveMiningStateDto = SaveMiningStateDto;
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SaveMiningStateDto.prototype, "balance", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => MiningTokenBalancesDto),
    __metadata("design:type", MiningTokenBalancesDto)
], SaveMiningStateDto.prototype, "tokenBalances", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SaveMiningStateDto.prototype, "ldpBalance", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SaveMiningStateDto.prototype, "tapCount", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], SaveMiningStateDto.prototype, "ownedTier", void 0);
class UpdateMiningPerTapConfigDto {
}
exports.UpdateMiningPerTapConfigDto = UpdateMiningPerTapConfigDto;
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningPerTapConfigDto.prototype, "NWC", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningPerTapConfigDto.prototype, "USDC", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningPerTapConfigDto.prototype, "BTC", void 0);
class BridgeMiningTokenDto {
}
exports.BridgeMiningTokenDto = BridgeMiningTokenDto;
__decorate([
    (0, class_validator_2.IsString)(),
    (0, class_validator_2.IsIn)(['NWC', 'USDC', 'BTC']),
    __metadata("design:type", String)
], BridgeMiningTokenDto.prototype, "token", void 0);
__decorate([
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0.00000001),
    __metadata("design:type", Number)
], BridgeMiningTokenDto.prototype, "amount", void 0);
class CreateMiningBoosterDto {
}
exports.CreateMiningBoosterDto = CreateMiningBoosterDto;
__decorate([
    (0, class_validator_2.IsString)(),
    (0, class_validator_2.MaxLength)(80),
    __metadata("design:type", String)
], CreateMiningBoosterDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateMiningBoosterDto.prototype, "bonusPerTap", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateMiningBoosterDto.prototype, "cost", void 0);
__decorate([
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateMiningBoosterDto.prototype, "durationHours", void 0);
class UpdateMiningBoosterDto {
}
exports.UpdateMiningBoosterDto = UpdateMiningBoosterDto;
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsString)(),
    (0, class_validator_2.MaxLength)(80),
    __metadata("design:type", String)
], UpdateMiningBoosterDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], UpdateMiningBoosterDto.prototype, "bonusPerTap", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningBoosterDto.prototype, "cost", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], UpdateMiningBoosterDto.prototype, "durationHours", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateMiningBoosterDto.prototype, "isActive", void 0);
class CreateMiningRankTierDto {
}
exports.CreateMiningRankTierDto = CreateMiningRankTierDto;
__decorate([
    (0, class_validator_2.IsString)(),
    (0, class_validator_2.MaxLength)(64),
    __metadata("design:type", String)
], CreateMiningRankTierDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateMiningRankTierDto.prototype, "minMinedBalance", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateMiningRankTierDto.prototype, "bonusPerTap", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateMiningRankTierDto.prototype, "sortOrder", void 0);
class UpdateMiningRankTierDto {
}
exports.UpdateMiningRankTierDto = UpdateMiningRankTierDto;
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsString)(),
    (0, class_validator_2.MaxLength)(64),
    __metadata("design:type", String)
], UpdateMiningRankTierDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningRankTierDto.prototype, "minMinedBalance", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateMiningRankTierDto.prototype, "bonusPerTap", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UpdateMiningRankTierDto.prototype, "sortOrder", void 0);
__decorate([
    (0, class_validator_2.IsOptional)(),
    (0, class_validator_2.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateMiningRankTierDto.prototype, "isActive", void 0);
//# sourceMappingURL=mining.dto.js.map