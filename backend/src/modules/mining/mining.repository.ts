import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '@database/schemas/user.schema';
import {
  MiningBooster,
  MiningBoosterDocument,
} from '@database/schemas/mining-booster.schema';
import {
  MiningRankTier,
  MiningRankTierDocument,
} from '@database/schemas/mining-rank-tier.schema';
import { MiningConfig, MiningConfigDocument } from '@database/schemas/mining-config.schema';

@Injectable()
export class MiningRepository {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(MiningBooster.name)
    private readonly miningBoosterModel: Model<MiningBoosterDocument>,
    @InjectModel(MiningRankTier.name)
    private readonly miningRankTierModel: Model<MiningRankTierDocument>,
    @InjectModel(MiningConfig.name)
    private readonly miningConfigModel: Model<MiningConfigDocument>,
  ) {}

  async findUser(userId: Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(userId).exec();
  }

  async saveMiningState(params: {
    userId: Types.ObjectId;
    balance: number;
    tokenBalances: { NWC: number; USDC: number; BTC: number };
    ldpBalance: number;
    tapCount: number;
    ownedTier: number;
  }): Promise<void> {
    await this.userModel.updateOne(
      { _id: params.userId },
      {
        $set: {
          'mining.balance': params.balance,
          'mining.tokenBalances': params.tokenBalances,
          'mining.ldpBalance': params.ldpBalance,
          'mining.tapCount': params.tapCount,
          'mining.ownedTier': params.ownedTier,
          'mining.updatedAt': new Date(),
        },
      },
    );
  }

  async listBoosters(): Promise<MiningBoosterDocument[]> {
    return this.miningBoosterModel.find({}).sort({ createdAt: 1 }).exec();
  }

  async getOrCreateConfig(): Promise<MiningConfigDocument> {
    const existing = await this.miningConfigModel.findOne({}).exec();
    if (existing) return existing;
    return this.miningConfigModel.create({ perTap: { NWC: 1, USDC: 0.0034, BTC: 0.0034 } });
  }

  async findBoosterById(id: string): Promise<MiningBoosterDocument | null> {
    return this.miningBoosterModel.findById(id).exec();
  }

  async listRankTiers(): Promise<MiningRankTierDocument[]> {
    return this.miningRankTierModel.find({}).sort({ minMinedBalance: 1, sortOrder: -1 }).exec();
  }

  async findRankTierById(id: string): Promise<MiningRankTierDocument | null> {
    return this.miningRankTierModel.findById(id).exec();
  }

  async createRankTier(params: {
    name: string;
    minMinedBalance: number;
    bonusPerTap: number;
    sortOrder: number;
    isActive?: boolean;
  }): Promise<MiningRankTierDocument> {
    return this.miningRankTierModel.create({
      name: params.name,
      minMinedBalance: params.minMinedBalance,
      bonusPerTap: params.bonusPerTap,
      sortOrder: params.sortOrder,
      isActive: params.isActive ?? true,
    });
  }

  async createBooster(params: {
    name: string;
    bonusPerTap: number;
    cost: number;
    durationHours: number;
    isActive?: boolean;
  }): Promise<MiningBoosterDocument> {
    return this.miningBoosterModel.create({
      name: params.name,
      bonusPerTap: params.bonusPerTap,
      cost: params.cost,
      durationHours: params.durationHours,
      isActive: params.isActive ?? true,
    });
  }

  async deleteBoosterById(id: string): Promise<{ deleted: boolean }> {
    if (!Types.ObjectId.isValid(id)) return { deleted: false };
    const res = await this.miningBoosterModel.deleteOne({ _id: new Types.ObjectId(id) }).exec();
    return { deleted: (res.deletedCount ?? 0) > 0 };
  }

  /** Remove booster from all users (purchased list + active session). */
  async purgeBoosterFromUsers(boosterId: string): Promise<void> {
    await this.userModel.updateMany({}, { $pull: { 'mining.purchasedBoosterIds': boosterId } }).exec();
    await this.userModel
      .updateMany(
        { 'mining.activeBoosterId': boosterId },
        { $unset: { 'mining.activeBoosterId': 1, 'mining.activeBoosterExpiresAt': 1 } },
      )
      .exec();
  }
}
