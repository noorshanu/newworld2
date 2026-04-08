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
exports.UpdateStakingPositionStatusDto = exports.UpdateStakingPlanDto = exports.UpdateMiningRankTierDto = exports.UpdateMiningBoosterDto = exports.UpdateMiningPerTapConfigDto = exports.CreateStakingPlanDto = exports.CreateMiningRankTierDto = exports.CreateMiningBoosterDto = exports.AdminSendMessageDto = exports.AdminStartChatDto = exports.AdminUpdateMiningDto = exports.AdminUpdateUserDto = void 0;
const class_validator_1 = require("class-validator");
const user_schema_1 = require("../../database/schemas/user.schema");
const mining_dto_1 = require("../mining/dto/mining.dto");
Object.defineProperty(exports, "CreateMiningBoosterDto", { enumerable: true, get: function () { return mining_dto_1.CreateMiningBoosterDto; } });
Object.defineProperty(exports, "CreateMiningRankTierDto", { enumerable: true, get: function () { return mining_dto_1.CreateMiningRankTierDto; } });
Object.defineProperty(exports, "UpdateMiningBoosterDto", { enumerable: true, get: function () { return mining_dto_1.UpdateMiningBoosterDto; } });
Object.defineProperty(exports, "UpdateMiningRankTierDto", { enumerable: true, get: function () { return mining_dto_1.UpdateMiningRankTierDto; } });
const mining_dto_2 = require("../mining/dto/mining.dto");
Object.defineProperty(exports, "UpdateMiningPerTapConfigDto", { enumerable: true, get: function () { return mining_dto_2.UpdateMiningPerTapConfigDto; } });
const class_validator_2 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const staking_dto_1 = require("../staking/dto/staking.dto");
Object.defineProperty(exports, "CreateStakingPlanDto", { enumerable: true, get: function () { return staking_dto_1.CreateStakingPlanDto; } });
Object.defineProperty(exports, "UpdateStakingPlanDto", { enumerable: true, get: function () { return staking_dto_1.UpdateStakingPlanDto; } });
Object.defineProperty(exports, "UpdateStakingPositionStatusDto", { enumerable: true, get: function () { return staking_dto_1.UpdateStakingPositionStatusDto; } });
class AdminUpdateUserDto {
}
exports.AdminUpdateUserDto = AdminUpdateUserDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_schema_1.UserStatus),
    __metadata("design:type", String)
], AdminUpdateUserDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AdminUpdateUserDto.prototype, "isAdmin", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminUpdateUserDto.prototype, "displayName", void 0);
class AdminUpdateMiningDto {
}
exports.AdminUpdateMiningDto = AdminUpdateMiningDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdminUpdateMiningDto.prototype, "balance", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_2.IsObject)(),
    (0, class_validator_2.ValidateNested)(),
    (0, class_transformer_1.Type)(() => mining_dto_2.MiningTokenBalancesDto),
    __metadata("design:type", mining_dto_2.MiningTokenBalancesDto)
], AdminUpdateMiningDto.prototype, "tokenBalances", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_2.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdminUpdateMiningDto.prototype, "ldpBalance", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], AdminUpdateMiningDto.prototype, "tapCount", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Number)
], AdminUpdateMiningDto.prototype, "ownedTier", void 0);
class AdminStartChatDto {
}
exports.AdminStartChatDto = AdminStartChatDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminStartChatDto.prototype, "userId", void 0);
class AdminSendMessageDto {
}
exports.AdminSendMessageDto = AdminSendMessageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminSendMessageDto.prototype, "text", void 0);
//# sourceMappingURL=admin.dto.js.map