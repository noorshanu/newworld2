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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/auth/jwt-auth.guard");
const admin_dto_1 = require("./admin.dto");
const admin_service_1 = require("./admin.service");
let AdminController = class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }
    async users(req, search, status, isAdmin) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listUsers({ search, status, isAdmin });
    }
    async updateUser(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateUser(id, dto);
    }
    async miningUsers(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listMiningUsers();
    }
    async updateMining(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateMining(id, dto);
    }
    async miningConfig(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.getMiningPerTapConfig();
    }
    async updateMiningConfig(req, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateMiningPerTapConfig(dto);
    }
    async miningBoosters(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listMiningBoosters();
    }
    async createMiningBooster(req, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.createMiningBooster(dto);
    }
    async updateMiningBooster(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateMiningBooster(id, dto);
    }
    async deleteMiningBooster(req, id) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.deleteMiningBooster(id);
    }
    async miningRanks(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listMiningRankTiers();
    }
    async createMiningRank(req, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.createMiningRankTier(dto);
    }
    async updateMiningRank(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateMiningRankTier(id, dto);
    }
    async stakingPlans(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listStakingPlans();
    }
    async createStakingPlan(req, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.createStakingPlan(dto);
    }
    async updateStakingPlan(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateStakingPlan(id, dto);
    }
    async deleteStakingPlan(req, id) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.deleteStakingPlan(id);
    }
    async stakingPositions(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listStakingPositions();
    }
    async updateStakingPositionStatus(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.updateStakingPositionStatus(id, dto);
    }
    async chatUsers(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.getChatDirectoryForAdmin(req.user.userId);
    }
    async openChat(req, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.openConversationWithUser(req.user.userId, dto.userId);
    }
    async myConversations(req) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.listMyConversations(req.user.userId);
    }
    async messages(req, id) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.getMessages(id, req.user.userId);
    }
    async sendMessage(req, id, dto) {
        await this.adminService.assertAdmin(req.user.userId);
        return this.adminService.sendMessage(id, req.user.userId, dto.text);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('isAdmin')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "users", null);
__decorate([
    (0, common_1.Patch)('users/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.AdminUpdateUserDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Get)('mining/users'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "miningUsers", null);
__decorate([
    (0, common_1.Patch)('mining/users/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.AdminUpdateMiningDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMining", null);
__decorate([
    (0, common_1.Get)('mining/config'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "miningConfig", null);
__decorate([
    (0, common_1.Patch)('mining/config'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.UpdateMiningPerTapConfigDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMiningConfig", null);
__decorate([
    (0, common_1.Get)('mining/boosters'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "miningBoosters", null);
__decorate([
    (0, common_1.Post)('mining/boosters'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.CreateMiningBoosterDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createMiningBooster", null);
__decorate([
    (0, common_1.Patch)('mining/boosters/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateMiningBoosterDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMiningBooster", null);
__decorate([
    (0, common_1.Delete)('mining/boosters/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteMiningBooster", null);
__decorate([
    (0, common_1.Get)('mining/ranks'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "miningRanks", null);
__decorate([
    (0, common_1.Post)('mining/ranks'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.CreateMiningRankTierDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createMiningRank", null);
__decorate([
    (0, common_1.Patch)('mining/ranks/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateMiningRankTierDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMiningRank", null);
__decorate([
    (0, common_1.Get)('staking/plans'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "stakingPlans", null);
__decorate([
    (0, common_1.Post)('staking/plans'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.CreateStakingPlanDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStakingPlan", null);
__decorate([
    (0, common_1.Patch)('staking/plans/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateStakingPlanDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateStakingPlan", null);
__decorate([
    (0, common_1.Delete)('staking/plans/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteStakingPlan", null);
__decorate([
    (0, common_1.Get)('staking/positions'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "stakingPositions", null);
__decorate([
    (0, common_1.Patch)('staking/positions/:id/status'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateStakingPositionStatusDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateStakingPositionStatus", null);
__decorate([
    (0, common_1.Get)('chat/users'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "chatUsers", null);
__decorate([
    (0, common_1.Post)('chat/open'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, admin_dto_1.AdminStartChatDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "openChat", null);
__decorate([
    (0, common_1.Get)('chat/conversations'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "myConversations", null);
__decorate([
    (0, common_1.Get)('chat/conversations/:id/messages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "messages", null);
__decorate([
    (0, common_1.Post)('chat/conversations/:id/messages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.AdminSendMessageDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "sendMessage", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map