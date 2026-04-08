import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { MiningRepository } from '@modules/mining/mining.repository';
import {
  BridgeMiningTokenDto,
  CreateMiningBoosterDto,
  CreateMiningRankTierDto,
  UpdateMiningPerTapConfigDto,
  UpdateMiningBoosterDto,
  UpdateMiningRankTierDto,
} from '@modules/mining/dto/mining.dto';
import type { MiningRankTierDocument } from '@database/schemas/mining-rank-tier.schema';

@Injectable()
export class MiningService {
  constructor(private readonly miningRepository: MiningRepository) {}

  private clamp(n: number, min = 0): number {
    return Number.isFinite(n) ? Math.max(min, n) : min;
  }

  private readTokenBalances(mining: any) {
    const legacy = this.clamp(Number(mining?.balance) || 0, 0);
    return {
      NWC: this.clamp(Number(mining?.tokenBalances?.NWC), 0) || legacy,
      USDC: this.clamp(Number(mining?.tokenBalances?.USDC), 0),
      BTC: this.clamp(Number(mining?.tokenBalances?.BTC), 0),
    };
  }

  private async readPerTapConfig() {
    const cfg = await this.miningRepository.getOrCreateConfig();
    return {
      NWC: this.clamp(Number(cfg.perTap?.NWC), 0),
      USDC: this.clamp(Number(cfg.perTap?.USDC), 0),
      BTC: this.clamp(Number(cfg.perTap?.BTC), 0),
    };
  }

  private resolveRankForBalance(
    balance: number,
    tiers: MiningRankTierDocument[],
  ): MiningRankTierDocument | null {
    const active = tiers.filter((t) => t.isActive);
    const sorted = [...active].sort((a, b) => {
      if (b.minMinedBalance !== a.minMinedBalance) return b.minMinedBalance - a.minMinedBalance;
      if (b.sortOrder !== a.sortOrder) return b.sortOrder - a.sortOrder;
      return b.bonusPerTap - a.bonusPerTap;
    });
    return sorted.find((t) => balance >= t.minMinedBalance) ?? null;
  }

  async getState(userId: string) {
    const user = await this.miningRepository.findUser(new Types.ObjectId(userId));
    if (!user) throw new NotFoundException('User not found');
    const boosters = await this.miningRepository.listBoosters();
    const rankTiers = await this.miningRepository.listRankTiers();
    const now = new Date();
    const activeBoost =
      user.mining?.activeBoosterId &&
      user.mining?.activeBoosterExpiresAt &&
      new Date(user.mining.activeBoosterExpiresAt).getTime() > now.getTime()
        ? boosters.find((b) => b._id.toString() === user.mining?.activeBoosterId && b.isActive)
        : null;
    const mining = user.mining ?? {
      balance: 0,
      tapCount: 0,
      ownedTier: 0,
      purchasedBoosterIds: [],
      updatedAt: new Date(),
    };
    const tokenBalances = this.readTokenBalances(mining);
    const balance = tokenBalances.NWC;
    const ldpBalance = this.clamp(Number((mining as any).ldpBalance), 0);
    const drillBonus = Number(mining.ownedTier) || 0;
    const rankMatch = this.resolveRankForBalance(balance, rankTiers);
    const rankBonusPerTap = rankMatch ? Number(rankMatch.bonusPerTap) || 0 : 0;
    const perTapConfig = await this.readPerTapConfig();
    const bonus = drillBonus + rankBonusPerTap;
    const basePerTap = perTapConfig.NWC + bonus;
    const boosterBonus = activeBoost ? Number(activeBoost.bonusPerTap) : 0;
    const effectivePerTapByToken = {
      NWC: perTapConfig.NWC + bonus + boosterBonus,
      USDC: perTapConfig.USDC + bonus + boosterBonus,
      BTC: perTapConfig.BTC + bonus + boosterBonus,
    };
    return {
      balance,
      tokenBalances,
      ldpBalance,
      perTapConfig,
      tapCount: Number(mining.tapCount) || 0,
      ownedTier: Number(mining.ownedTier) || 0,
      drillBonusPerTap: drillBonus,
      rankBonusPerTap,
      rankTier: rankMatch
        ? {
            id: rankMatch._id.toString(),
            name: rankMatch.name,
            minMinedBalance: rankMatch.minMinedBalance,
            bonusPerTap: rankMatch.bonusPerTap,
            sortOrder: rankMatch.sortOrder,
          }
        : null,
      basePerTap,
      boosterBonus,
      effectivePerTap: effectivePerTapByToken.NWC,
      effectivePerTapByToken,
      purchasedBoosterIds: Array.isArray(mining.purchasedBoosterIds) ? mining.purchasedBoosterIds : [],
      activeBooster: activeBoost
        ? {
            id: activeBoost._id.toString(),
            name: activeBoost.name,
            bonusPerTap: activeBoost.bonusPerTap,
            expiresAt: new Date(mining.activeBoosterExpiresAt as Date).toISOString(),
          }
        : null,
      updatedAt: (mining.updatedAt ?? new Date()).toISOString(),
    };
  }

  async saveState(
    userId: string,
    params: {
      balance?: number;
      tokenBalances?: { NWC: number; USDC: number; BTC: number };
      ldpBalance?: number;
      tapCount: number;
      ownedTier: number;
    },
  ) {
    const tokenBalances = {
      NWC: this.clamp(Number(params.tokenBalances?.NWC ?? params.balance ?? 0), 0),
      USDC: this.clamp(Number(params.tokenBalances?.USDC ?? 0), 0),
      BTC: this.clamp(Number(params.tokenBalances?.BTC ?? 0), 0),
    };
    const balance = tokenBalances.NWC;
    const ldpBalance = this.clamp(Number(params.ldpBalance ?? 0), 0);
    const tapCount = Math.max(0, Math.floor(params.tapCount));
    const ownedTier = Math.min(5, Math.max(0, Math.floor(params.ownedTier)));
    await this.miningRepository.saveMiningState({
      userId: new Types.ObjectId(userId),
      balance,
      tokenBalances,
      ldpBalance,
      tapCount,
      ownedTier,
    });
    return this.getState(userId);
  }

  async bridgeTokenToLdp(userId: string, dto: BridgeMiningTokenDto) {
    const user = await this.miningRepository.findUser(new Types.ObjectId(userId));
    if (!user) throw new NotFoundException('User not found');
    const mining = (user.mining ?? {}) as any;
    const tokenBalances = this.readTokenBalances(mining);
    const amount = this.clamp(Number(dto.amount), 0);
    if (amount <= 0) throw new BadRequestException('Amount must be greater than 0');
    if ((tokenBalances[dto.token] ?? 0) < amount) {
      throw new BadRequestException(`Not enough ${dto.token} balance`);
    }
    tokenBalances[dto.token] = this.clamp(tokenBalances[dto.token] - amount, 0);
    const ldpBalance = this.clamp(Number(mining.ldpBalance) + amount, 0);
    user.mining = {
      ...mining,
      balance: tokenBalances.NWC,
      tokenBalances,
      ldpBalance,
      updatedAt: new Date(),
    } as any;
    await user.save();
    return this.getState(userId);
  }

  async getPerTapConfig() {
    return this.readPerTapConfig();
  }

  async adminUpdatePerTapConfig(dto: UpdateMiningPerTapConfigDto) {
    const cfg = await this.miningRepository.getOrCreateConfig();
    cfg.perTap = {
      NWC: this.clamp(Number(dto.NWC ?? cfg.perTap?.NWC ?? 1), 0),
      USDC: this.clamp(Number(dto.USDC ?? cfg.perTap?.USDC ?? 0.0034), 0),
      BTC: this.clamp(Number(dto.BTC ?? cfg.perTap?.BTC ?? 0.0034), 0),
    };
    await cfg.save();
    return this.readPerTapConfig();
  }

  async listRankTiersPublic() {
    const rows = await this.miningRepository.listRankTiers();
    return rows
      .filter((r) => r.isActive)
      .sort((a, b) => a.minMinedBalance - b.minMinedBalance || a.sortOrder - b.sortOrder)
      .map((r) => ({
        id: r._id.toString(),
        name: r.name,
        minMinedBalance: r.minMinedBalance,
        bonusPerTap: r.bonusPerTap,
        sortOrder: r.sortOrder,
      }));
  }

  async listRankTiersAdmin() {
    const rows = await this.miningRepository.listRankTiers();
    return rows.map((r) => ({
      id: r._id.toString(),
      name: r.name,
      minMinedBalance: r.minMinedBalance,
      bonusPerTap: r.bonusPerTap,
      sortOrder: r.sortOrder,
      isActive: r.isActive,
    }));
  }

  async listBoosters() {
    const rows = await this.miningRepository.listBoosters();
    return rows.map((b) => ({
      id: b._id.toString(),
      name: b.name,
      bonusPerTap: b.bonusPerTap,
      cost: b.cost,
      durationHours: b.durationHours,
      isActive: b.isActive,
    }));
  }

  async buyBooster(userId: string, boosterId: string) {
    const user = await this.miningRepository.findUser(new Types.ObjectId(userId));
    if (!user) throw new NotFoundException('User not found');
    const booster = await this.miningRepository.findBoosterById(boosterId);
    if (!booster || !booster.isActive) throw new NotFoundException('Booster not found');
    const mining = user.mining ?? {
      balance: 0,
      tapCount: 0,
      ownedTier: 0,
      purchasedBoosterIds: [],
      updatedAt: new Date(),
    };
    const tokenBalances = this.readTokenBalances(mining);
    if ((Number(tokenBalances.NWC) || 0) < booster.cost) {
      throw new BadRequestException('Not enough NWC balance');
    }
    const purchased = new Set(Array.isArray(mining.purchasedBoosterIds) ? mining.purchasedBoosterIds : []);
    purchased.add(booster._id.toString());
    user.mining = {
      ...mining,
      balance: Math.max(0, (Number(tokenBalances.NWC) || 0) - booster.cost),
      tokenBalances: {
        ...tokenBalances,
        NWC: Math.max(0, (Number(tokenBalances.NWC) || 0) - booster.cost),
      },
      purchasedBoosterIds: [...purchased],
      updatedAt: new Date(),
    } as any;
    await user.save();
    return this.getState(userId);
  }

  async activateBooster(userId: string, boosterId: string) {
    const user = await this.miningRepository.findUser(new Types.ObjectId(userId));
    if (!user) throw new NotFoundException('User not found');
    const booster = await this.miningRepository.findBoosterById(boosterId);
    if (!booster || !booster.isActive) throw new NotFoundException('Booster not found');
    const mining = user.mining ?? {
      balance: 0,
      tapCount: 0,
      ownedTier: 0,
      purchasedBoosterIds: [],
      updatedAt: new Date(),
    };
    const purchased = Array.isArray(mining.purchasedBoosterIds) ? mining.purchasedBoosterIds : [];
    if (!purchased.includes(booster._id.toString())) {
      throw new BadRequestException('Buy booster first');
    }
    const expiresAt = new Date(Date.now() + Number(booster.durationHours) * 60 * 60 * 1000);
    user.mining = {
      ...mining,
      activeBoosterId: booster._id.toString(),
      activeBoosterExpiresAt: expiresAt,
      updatedAt: new Date(),
    } as any;
    await user.save();
    return this.getState(userId);
  }

  async adminCreateBooster(dto: CreateMiningBoosterDto) {
    const row = await this.miningRepository.createBooster({
      name: dto.name.trim(),
      bonusPerTap: Math.max(1, Math.floor(dto.bonusPerTap)),
      cost: Math.max(0, Math.floor(dto.cost)),
      durationHours: Math.max(1, Number(dto.durationHours)),
      isActive: true,
    });
    return {
      id: row._id.toString(),
      name: row.name,
      bonusPerTap: row.bonusPerTap,
      cost: row.cost,
      durationHours: row.durationHours,
      isActive: row.isActive,
    };
  }

  async adminUpdateBooster(id: string, dto: UpdateMiningBoosterDto) {
    const row = await this.miningRepository.findBoosterById(id);
    if (!row) throw new NotFoundException('Booster not found');
    if (typeof dto.name === 'string') row.name = dto.name.trim() || row.name;
    if (typeof dto.bonusPerTap === 'number') row.bonusPerTap = Math.max(1, Math.floor(dto.bonusPerTap));
    if (typeof dto.cost === 'number') row.cost = Math.max(0, Math.floor(dto.cost));
    if (typeof dto.durationHours === 'number') row.durationHours = Math.max(1, Number(dto.durationHours));
    if (typeof dto.isActive === 'boolean') row.isActive = dto.isActive;
    await row.save();
    return {
      id: row._id.toString(),
      name: row.name,
      bonusPerTap: row.bonusPerTap,
      cost: row.cost,
      durationHours: row.durationHours,
      isActive: row.isActive,
    };
  }

  async adminDeleteBooster(id: string) {
    const existing = await this.miningRepository.findBoosterById(id);
    if (!existing) throw new NotFoundException('Booster not found');
    await this.miningRepository.purgeBoosterFromUsers(id);
    const { deleted } = await this.miningRepository.deleteBoosterById(id);
    if (!deleted) throw new NotFoundException('Booster not found');
    return { ok: true };
  }

  async adminCreateRankTier(dto: CreateMiningRankTierDto) {
    const row = await this.miningRepository.createRankTier({
      name: dto.name.trim(),
      minMinedBalance: Math.max(0, Math.floor(dto.minMinedBalance)),
      bonusPerTap: Math.max(0, Math.floor(dto.bonusPerTap)),
      sortOrder: dto.sortOrder ?? 0,
      isActive: true,
    });
    return {
      id: row._id.toString(),
      name: row.name,
      minMinedBalance: row.minMinedBalance,
      bonusPerTap: row.bonusPerTap,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  }

  async adminUpdateRankTier(id: string, dto: UpdateMiningRankTierDto) {
    const row = await this.miningRepository.findRankTierById(id);
    if (!row) throw new NotFoundException('Rank tier not found');
    if (typeof dto.name === 'string') row.name = dto.name.trim() || row.name;
    if (typeof dto.minMinedBalance === 'number') row.minMinedBalance = Math.max(0, Math.floor(dto.minMinedBalance));
    if (typeof dto.bonusPerTap === 'number') row.bonusPerTap = Math.max(0, Math.floor(dto.bonusPerTap));
    if (typeof dto.sortOrder === 'number') row.sortOrder = dto.sortOrder;
    if (typeof dto.isActive === 'boolean') row.isActive = dto.isActive;
    await row.save();
    return {
      id: row._id.toString(),
      name: row.name,
      minMinedBalance: row.minMinedBalance,
      bonusPerTap: row.bonusPerTap,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    };
  }
}
