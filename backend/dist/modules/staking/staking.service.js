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
exports.StakingService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const staking_plan_schema_1 = require("../../database/schemas/staking-plan.schema");
const staking_position_schema_1 = require("../../database/schemas/staking-position.schema");
const user_schema_1 = require("../../database/schemas/user.schema");
let StakingService = class StakingService {
    constructor(stakingPlanModel, stakingPositionModel, userModel) {
        this.stakingPlanModel = stakingPlanModel;
        this.stakingPositionModel = stakingPositionModel;
        this.userModel = userModel;
    }
    async listPlans(includeInactive = false) {
        const rows = await this.stakingPlanModel
            .find(includeInactive ? {} : { isActive: true })
            .sort({ apy: -1, durationDays: 1 })
            .lean()
            .exec();
        return rows.map((p) => ({
            id: p._id.toString(),
            name: p.name,
            asset: p.asset,
            durationDays: p.durationDays,
            apy: p.apy,
            minAmount: p.minAmount,
            isActive: p.isActive,
        }));
    }
    async listMyPositions(userId) {
        const rows = await this.stakingPositionModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .lean()
            .exec();
        return rows.map((p) => ({
            id: p._id.toString(),
            planId: p.planId?.toString?.() ?? String(p.planId),
            asset: p.asset,
            amount: p.amount,
            walletAddress: p.walletAddress,
            txHash: p.txHash,
            status: p.status,
            unlockAt: p.unlockAt,
            createdAt: p.createdAt,
        }));
    }
    async createPosition(userId, dto) {
        if (!mongoose_2.Types.ObjectId.isValid(dto.planId))
            throw new common_1.BadRequestException('Invalid plan');
        const plan = await this.stakingPlanModel.findById(dto.planId).exec();
        if (!plan || !plan.isActive)
            throw new common_1.NotFoundException('Staking plan not found');
        if (dto.amount < plan.minAmount)
            throw new common_1.BadRequestException(`Minimum amount is ${plan.minAmount}`);
        const user = await this.userModel.findById(new mongoose_2.Types.ObjectId(userId)).exec();
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const balances = {
            NWC: Number(user.mining?.tokenBalances?.NWC ?? user.mining?.balance ?? 0),
            USDC: Number(user.mining?.tokenBalances?.USDC ?? 0),
            BTC: Number(user.mining?.tokenBalances?.BTC ?? 0),
        };
        if ((balances[plan.asset] ?? 0) < dto.amount) {
            throw new common_1.BadRequestException(`Not enough ${plan.asset} balance`);
        }
        balances[plan.asset] = Math.max(0, balances[plan.asset] - dto.amount);
        user.mining = {
            ...user.mining,
            balance: balances.NWC,
            tokenBalances: balances,
            updatedAt: new Date(),
        };
        await user.save();
        const unlockAt = new Date(Date.now() + Number(plan.durationDays) * 86400000);
        const row = await this.stakingPositionModel.create({
            userId: new mongoose_2.Types.ObjectId(userId),
            planId: plan._id,
            asset: plan.asset,
            amount: dto.amount,
            walletAddress: dto.walletAddress?.trim?.() || 'internal-wallet-balance',
            txHash: dto.txHash?.trim?.() || `internal-${Date.now()}`,
            status: 'ACTIVE',
            unlockAt,
        });
        return {
            id: row._id.toString(),
            planId: row.planId.toString(),
            asset: row.asset,
            amount: row.amount,
            walletAddress: row.walletAddress,
            txHash: row.txHash,
            status: row.status,
            unlockAt: row.unlockAt,
        };
    }
    async adminCreatePlan(dto) {
        const row = await this.stakingPlanModel.create({
            name: dto.name.trim(),
            asset: dto.asset,
            durationDays: Math.max(1, Number(dto.durationDays)),
            apy: Math.max(0, Number(dto.apy)),
            minAmount: Math.max(0, Number(dto.minAmount)),
            isActive: true,
        });
        return { id: row._id.toString() };
    }
    async adminUpdatePlan(id, dto) {
        const row = await this.stakingPlanModel.findById(id).exec();
        if (!row)
            throw new common_1.NotFoundException('Plan not found');
        if (dto.name !== undefined)
            row.name = dto.name.trim() || row.name;
        if (dto.asset !== undefined)
            row.asset = dto.asset;
        if (dto.durationDays !== undefined)
            row.durationDays = Math.max(1, Number(dto.durationDays));
        if (dto.apy !== undefined)
            row.apy = Math.max(0, Number(dto.apy));
        if (dto.minAmount !== undefined)
            row.minAmount = Math.max(0, Number(dto.minAmount));
        if (typeof dto.isActive === 'boolean')
            row.isActive = dto.isActive;
        await row.save();
        return { ok: true };
    }
    async adminDeletePlan(id) {
        await this.stakingPlanModel.deleteOne({ _id: new mongoose_2.Types.ObjectId(id) }).exec();
        return { ok: true };
    }
    async adminListPositions() {
        const rows = await this.stakingPositionModel.find({}).sort({ createdAt: -1 }).lean().exec();
        return rows.map((p) => ({
            id: p._id.toString(),
            userId: p.userId?.toString?.() ?? String(p.userId),
            planId: p.planId?.toString?.() ?? String(p.planId),
            asset: p.asset,
            amount: p.amount,
            walletAddress: p.walletAddress,
            txHash: p.txHash,
            status: p.status,
            unlockAt: p.unlockAt,
            createdAt: p.createdAt,
        }));
    }
    async adminUpdatePositionStatus(id, dto) {
        const row = await this.stakingPositionModel.findById(id).exec();
        if (!row)
            throw new common_1.NotFoundException('Position not found');
        row.status = dto.status;
        await row.save();
        return { ok: true };
    }
};
exports.StakingService = StakingService;
exports.StakingService = StakingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(staking_plan_schema_1.StakingPlan.name)),
    __param(1, (0, mongoose_1.InjectModel)(staking_position_schema_1.StakingPosition.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], StakingService);
//# sourceMappingURL=staking.service.js.map