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
exports.MiningController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/auth/jwt-auth.guard");
const mining_dto_1 = require("./dto/mining.dto");
const mining_service_1 = require("./mining.service");
let MiningController = class MiningController {
    constructor(miningService) {
        this.miningService = miningService;
    }
    getState(req) {
        return this.miningService.getState(req.user.userId);
    }
    saveState(dto, req) {
        return this.miningService.saveState(req.user.userId, dto);
    }
    config() {
        return this.miningService.getPerTapConfig();
    }
    boosters() {
        return this.miningService.listBoosters();
    }
    ranks() {
        return this.miningService.listRankTiersPublic();
    }
    buyBooster(req, id) {
        return this.miningService.buyBooster(req.user.userId, id);
    }
    activateBooster(req, id) {
        return this.miningService.activateBooster(req.user.userId, id);
    }
    bridge(req, dto) {
        return this.miningService.bridgeTokenToLdp(req.user.userId, dto);
    }
};
exports.MiningController = MiningController;
__decorate([
    (0, common_1.Get)('state'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "getState", null);
__decorate([
    (0, common_1.Put)('state'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mining_dto_1.SaveMiningStateDto, Object]),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "saveState", null);
__decorate([
    (0, common_1.Get)('config'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "config", null);
__decorate([
    (0, common_1.Get)('boosters'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "boosters", null);
__decorate([
    (0, common_1.Get)('ranks'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "ranks", null);
__decorate([
    (0, common_1.Put)('boosters/:id/buy'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "buyBooster", null);
__decorate([
    (0, common_1.Put)('boosters/:id/activate'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "activateBooster", null);
__decorate([
    (0, common_1.Put)('bridge'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, mining_dto_1.BridgeMiningTokenDto]),
    __metadata("design:returntype", void 0)
], MiningController.prototype, "bridge", null);
exports.MiningController = MiningController = __decorate([
    (0, common_1.Controller)('mining'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [mining_service_1.MiningService])
], MiningController);
//# sourceMappingURL=mining.controller.js.map