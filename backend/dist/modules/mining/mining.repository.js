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
exports.MiningRepository = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../../database/schemas/user.schema");
const mining_booster_schema_1 = require("../../database/schemas/mining-booster.schema");
const mining_rank_tier_schema_1 = require("../../database/schemas/mining-rank-tier.schema");
const mining_config_schema_1 = require("../../database/schemas/mining-config.schema");
let MiningRepository = class MiningRepository {
    constructor(userModel, miningBoosterModel, miningRankTierModel, miningConfigModel) {
        this.userModel = userModel;
        this.miningBoosterModel = miningBoosterModel;
        this.miningRankTierModel = miningRankTierModel;
        this.miningConfigModel = miningConfigModel;
    }
    async findUser(userId) {
        return this.userModel.findById(userId).exec();
    }
    async saveMiningState(params) {
        await this.userModel.updateOne({ _id: params.userId }, {
            $set: {
                'mining.balance': params.balance,
                'mining.tokenBalances': params.tokenBalances,
                'mining.ldpBalance': params.ldpBalance,
                'mining.tapCount': params.tapCount,
                'mining.ownedTier': params.ownedTier,
                'mining.updatedAt': new Date(),
            },
        });
    }
    async listBoosters() {
        return this.miningBoosterModel.find({}).sort({ createdAt: 1 }).exec();
    }
    async getOrCreateConfig() {
        const existing = await this.miningConfigModel.findOne({}).exec();
        if (existing)
            return existing;
        return this.miningConfigModel.create({ perTap: { NWC: 1, USDC: 0.0034, BTC: 0.0034 } });
    }
    async findBoosterById(id) {
        return this.miningBoosterModel.findById(id).exec();
    }
    async listRankTiers() {
        return this.miningRankTierModel.find({}).sort({ minMinedBalance: 1, sortOrder: -1 }).exec();
    }
    async findRankTierById(id) {
        return this.miningRankTierModel.findById(id).exec();
    }
    async createRankTier(params) {
        return this.miningRankTierModel.create({
            name: params.name,
            minMinedBalance: params.minMinedBalance,
            bonusPerTap: params.bonusPerTap,
            sortOrder: params.sortOrder,
            isActive: params.isActive ?? true,
        });
    }
    async createBooster(params) {
        return this.miningBoosterModel.create({
            name: params.name,
            bonusPerTap: params.bonusPerTap,
            cost: params.cost,
            durationHours: params.durationHours,
            isActive: params.isActive ?? true,
        });
    }
    async deleteBoosterById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id))
            return { deleted: false };
        const res = await this.miningBoosterModel.deleteOne({ _id: new mongoose_2.Types.ObjectId(id) }).exec();
        return { deleted: (res.deletedCount ?? 0) > 0 };
    }
    /** Remove booster from all users (purchased list + active session). */
    async purgeBoosterFromUsers(boosterId) {
        await this.userModel.updateMany({}, { $pull: { 'mining.purchasedBoosterIds': boosterId } }).exec();
        await this.userModel
            .updateMany({ 'mining.activeBoosterId': boosterId }, { $unset: { 'mining.activeBoosterId': 1, 'mining.activeBoosterExpiresAt': 1 } })
            .exec();
    }
};
exports.MiningRepository = MiningRepository;
exports.MiningRepository = MiningRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(mining_booster_schema_1.MiningBooster.name)),
    __param(2, (0, mongoose_1.InjectModel)(mining_rank_tier_schema_1.MiningRankTier.name)),
    __param(3, (0, mongoose_1.InjectModel)(mining_config_schema_1.MiningConfig.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], MiningRepository);
//# sourceMappingURL=mining.repository.js.map