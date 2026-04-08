import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { StakingPlan, StakingPlanDocument } from '@database/schemas/staking-plan.schema';
import { StakingPosition, StakingPositionDocument } from '@database/schemas/staking-position.schema';
import { User, UserDocument } from '@database/schemas/user.schema';
import {
  CreateStakePositionDto,
  CreateStakingPlanDto,
  UpdateStakingPlanDto,
  UpdateStakingPositionStatusDto,
} from '@modules/staking/dto/staking.dto';

@Injectable()
export class StakingService {
  constructor(
    @InjectModel(StakingPlan.name) private readonly stakingPlanModel: Model<StakingPlanDocument>,
    @InjectModel(StakingPosition.name) private readonly stakingPositionModel: Model<StakingPositionDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async listPlans(includeInactive = false) {
    const rows = await this.stakingPlanModel
      .find(includeInactive ? {} : { isActive: true })
      .sort({ apy: -1, durationDays: 1 })
      .lean()
      .exec();
    return rows.map((p: any) => ({
      id: p._id.toString(),
      name: p.name,
      asset: p.asset,
      durationDays: p.durationDays,
      apy: p.apy,
      minAmount: p.minAmount,
      isActive: p.isActive,
    }));
  }

  async listMyPositions(userId: string) {
    const rows = await this.stakingPositionModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return rows.map((p: any) => ({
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

  async createPosition(userId: string, dto: CreateStakePositionDto) {
    if (!Types.ObjectId.isValid(dto.planId)) throw new BadRequestException('Invalid plan');
    const plan = await this.stakingPlanModel.findById(dto.planId).exec();
    if (!plan || !plan.isActive) throw new NotFoundException('Staking plan not found');
    if (dto.amount < plan.minAmount) throw new BadRequestException(`Minimum amount is ${plan.minAmount}`);
    const user = await this.userModel.findById(new Types.ObjectId(userId)).exec();
    if (!user) throw new NotFoundException('User not found');
    const balances = {
      NWC: Number((user.mining as any)?.tokenBalances?.NWC ?? (user.mining as any)?.balance ?? 0),
      USDC: Number((user.mining as any)?.tokenBalances?.USDC ?? 0),
      BTC: Number((user.mining as any)?.tokenBalances?.BTC ?? 0),
    };
    if ((balances[plan.asset] ?? 0) < dto.amount) {
      throw new BadRequestException(`Not enough ${plan.asset} balance`);
    }
    balances[plan.asset] = Math.max(0, balances[plan.asset] - dto.amount);
    user.mining = {
      ...(user.mining as any),
      balance: balances.NWC,
      tokenBalances: balances,
      updatedAt: new Date(),
    } as any;
    await user.save();
    const unlockAt = new Date(Date.now() + Number(plan.durationDays) * 86400000);
    const row = await this.stakingPositionModel.create({
      userId: new Types.ObjectId(userId),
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

  async adminCreatePlan(dto: CreateStakingPlanDto) {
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

  async adminUpdatePlan(id: string, dto: UpdateStakingPlanDto) {
    const row = await this.stakingPlanModel.findById(id).exec();
    if (!row) throw new NotFoundException('Plan not found');
    if (dto.name !== undefined) row.name = dto.name.trim() || row.name;
    if (dto.asset !== undefined) row.asset = dto.asset;
    if (dto.durationDays !== undefined) row.durationDays = Math.max(1, Number(dto.durationDays));
    if (dto.apy !== undefined) row.apy = Math.max(0, Number(dto.apy));
    if (dto.minAmount !== undefined) row.minAmount = Math.max(0, Number(dto.minAmount));
    if (typeof dto.isActive === 'boolean') row.isActive = dto.isActive;
    await row.save();
    return { ok: true };
  }

  async adminDeletePlan(id: string) {
    await this.stakingPlanModel.deleteOne({ _id: new Types.ObjectId(id) }).exec();
    return { ok: true };
  }

  async adminListPositions() {
    const rows = await this.stakingPositionModel.find({}).sort({ createdAt: -1 }).lean().exec();
    return rows.map((p: any) => ({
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

  async adminUpdatePositionStatus(id: string, dto: UpdateStakingPositionStatusDto) {
    const row = await this.stakingPositionModel.findById(id).exec();
    if (!row) throw new NotFoundException('Position not found');
    row.status = dto.status;
    await row.save();
    return { ok: true };
  }
}
