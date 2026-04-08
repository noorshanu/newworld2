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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../../database/schemas/user.schema");
const chat_service_1 = require("../chat/chat.service");
const mining_service_1 = require("../mining/mining.service");
const staking_service_1 = require("../staking/staking.service");
let AdminService = class AdminService {
    constructor(userModel, chatService, miningService, stakingService) {
        this.userModel = userModel;
        this.chatService = chatService;
        this.miningService = miningService;
        this.stakingService = stakingService;
    }
    async assertAdmin(adminUserId) {
        const admin = await this.userModel.findById(adminUserId).exec();
        if (!admin || !admin.isAdmin)
            throw new common_1.ForbiddenException('Admin access required');
        return admin;
    }
    async listUsers(params) {
        const q = {};
        if (params.status)
            q.status = params.status;
        if (params.isAdmin === 'true')
            q.isAdmin = true;
        if (params.isAdmin === 'false')
            q.isAdmin = false;
        if (params.search?.trim()) {
            q.$or = [
                { email: { $regex: params.search.trim(), $options: 'i' } },
                { username: { $regex: params.search.trim(), $options: 'i' } },
                { displayName: { $regex: params.search.trim(), $options: 'i' } },
            ];
        }
        const rows = await this.userModel
            .find(q)
            .select('email username displayName status isAdmin mining createdAt')
            .sort({ createdAt: -1 })
            .limit(300)
            .lean()
            .exec();
        return rows.map((u) => ({
            id: u._id.toString(),
            email: u.email,
            username: u.username,
            displayName: u.displayName,
            status: u.status,
            isAdmin: Boolean(u.isAdmin),
            mining: u.mining ?? null,
            createdAt: u.createdAt,
        }));
    }
    async updateUser(userId, patch) {
        const doc = await this.userModel.findById(new mongoose_2.Types.ObjectId(userId)).exec();
        if (!doc)
            throw new common_1.NotFoundException('User not found');
        if (patch.status)
            doc.status = patch.status;
        if (typeof patch.isAdmin === 'boolean')
            doc.isAdmin = patch.isAdmin;
        if (typeof patch.displayName === 'string')
            doc.displayName = patch.displayName.trim() || undefined;
        await doc.save();
        return {
            id: doc._id.toString(),
            email: doc.email,
            status: doc.status,
            isAdmin: doc.isAdmin,
            displayName: doc.displayName,
        };
    }
    async listMiningUsers() {
        const rows = await this.userModel
            .find({})
            .select('email displayName username mining')
            .sort({ 'mining.updatedAt': -1 })
            .limit(300)
            .lean()
            .exec();
        return rows.map((u) => ({
            userId: u._id.toString(),
            email: u.email,
            displayName: u.displayName || u.username || u.email,
            mining: u.mining ?? { balance: 0, tapCount: 0, ownedTier: 0 },
        }));
    }
    async updateMining(userId, state) {
        const user = await this.userModel.findById(new mongoose_2.Types.ObjectId(userId)).exec();
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const prev = user.mining ?? { purchasedBoosterIds: [] };
        const nwc = Math.max(0, Number(state.tokenBalances?.NWC ?? state.balance ?? prev.tokenBalances?.NWC ?? prev.balance ?? 0));
        const tokenBalances = {
            NWC: nwc,
            USDC: Math.max(0, Number(state.tokenBalances?.USDC ?? prev.tokenBalances?.USDC ?? 0)),
            BTC: Math.max(0, Number(state.tokenBalances?.BTC ?? prev.tokenBalances?.BTC ?? 0)),
        };
        user.mining = {
            ...prev,
            balance: nwc,
            tokenBalances,
            ldpBalance: Math.max(0, Number(state.ldpBalance ?? prev.ldpBalance ?? 0)),
            tapCount: Math.max(0, Math.floor(state.tapCount)),
            ownedTier: Math.min(5, Math.max(0, Math.floor(state.ownedTier))),
            purchasedBoosterIds: Array.isArray(prev.purchasedBoosterIds) ? prev.purchasedBoosterIds : [],
            updatedAt: new Date(),
        };
        await user.save();
        return { userId: user._id.toString(), mining: user.mining };
    }
    async getChatDirectoryForAdmin(adminUserId) {
        return this.chatService.getDirectory(adminUserId);
    }
    async openConversationWithUser(adminUserId, userId) {
        const conv = await this.chatService.getOrCreateConversationForPair(adminUserId, userId);
        return this.chatService.toConversationSummary(conv, adminUserId);
    }
    async listMyConversations(adminUserId) {
        return this.chatService.getConversations(adminUserId);
    }
    async getMessages(conversationId, adminUserId) {
        return this.chatService.getMessages(conversationId, adminUserId);
    }
    async sendMessage(conversationId, adminUserId, text) {
        return this.chatService.sendMessage(conversationId, adminUserId, text);
    }
    async listMiningBoosters() {
        return this.miningService.listBoosters();
    }
    async createMiningBooster(dto) {
        return this.miningService.adminCreateBooster(dto);
    }
    async updateMiningBooster(id, dto) {
        return this.miningService.adminUpdateBooster(id, dto);
    }
    async deleteMiningBooster(id) {
        return this.miningService.adminDeleteBooster(id);
    }
    async listMiningRankTiers() {
        return this.miningService.listRankTiersAdmin();
    }
    async createMiningRankTier(dto) {
        return this.miningService.adminCreateRankTier(dto);
    }
    async updateMiningRankTier(id, dto) {
        return this.miningService.adminUpdateRankTier(id, dto);
    }
    async getMiningPerTapConfig() {
        return this.miningService.getPerTapConfig();
    }
    async updateMiningPerTapConfig(dto) {
        return this.miningService.adminUpdatePerTapConfig(dto);
    }
    async listStakingPlans() {
        return this.stakingService.listPlans(true);
    }
    async createStakingPlan(dto) {
        return this.stakingService.adminCreatePlan(dto);
    }
    async updateStakingPlan(id, dto) {
        return this.stakingService.adminUpdatePlan(id, dto);
    }
    async deleteStakingPlan(id) {
        return this.stakingService.adminDeletePlan(id);
    }
    async listStakingPositions() {
        return this.stakingService.adminListPositions();
    }
    async updateStakingPositionStatus(id, dto) {
        return this.stakingService.adminUpdatePositionStatus(id, dto);
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        chat_service_1.ChatService,
        mining_service_1.MiningService,
        staking_service_1.StakingService])
], AdminService);
//# sourceMappingURL=admin.service.js.map