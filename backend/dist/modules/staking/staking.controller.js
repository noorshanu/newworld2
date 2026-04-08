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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StakingController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/auth/jwt-auth.guard");
const staking_dto_1 = require("./dto/staking.dto");
const staking_service_1 = require("./staking.service");
let StakingController = class StakingController {
    constructor(stakingService) {
        this.stakingService = stakingService;
    }
    plans() {
        return this.stakingService.listPlans(false);
    }
    positions(req) {
        return this.stakingService.listMyPositions(req.user.userId);
    }
    createPosition(req, dto) {
        return this.stakingService.createPosition(req.user.userId, dto);
    }
};
exports.StakingController = StakingController;
__decorate([
    (0, common_1.Get)('plans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StakingController.prototype, "plans", null);
__decorate([
    (0, common_1.Get)('positions'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StakingController.prototype, "positions", null);
__decorate([
    (0, common_1.Post)('positions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, staking_dto_1.CreateStakePositionDto]),
    __metadata("design:returntype", void 0)
], StakingController.prototype, "createPosition", null);
exports.StakingController = StakingController = __decorate([
    (0, common_1.Controller)('staking'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [staking_service_1.StakingService])
], StakingController);
//# sourceMappingURL=staking.controller.js.map