import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, UserStatus } from '@database/schemas/user.schema';
import { ChatService } from '@modules/chat/chat.service';
import { MiningService } from '@modules/mining/mining.service';
import { StakingService } from '@modules/staking/staking.service';
import {
  CreateMiningBoosterDto,
  CreateMiningRankTierDto,
  CreateStakingPlanDto,
  UpdateMiningPerTapConfigDto,
  UpdateMiningBoosterDto,
  UpdateMiningRankTierDto,
  UpdateStakingPlanDto,
  UpdateStakingPositionStatusDto,
} from '@modules/admin/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly chatService: ChatService,
    private readonly miningService: MiningService,
    private readonly stakingService: StakingService,
  ) {}

  async assertAdmin(adminUserId: string): Promise<UserDocument> {
    const admin = await this.userModel.findById(adminUserId).exec();
    if (!admin || !admin.isAdmin) throw new ForbiddenException('Admin access required');
    return admin;
  }

  async listUsers(params: { search?: string; status?: string; isAdmin?: string }) {
    const q: Record<string, unknown> = {};
    if (params.status) q.status = params.status;
    if (params.isAdmin === 'true') q.isAdmin = true;
    if (params.isAdmin === 'false') q.isAdmin = false;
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
    return (rows as any[]).map((u) => ({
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

  async updateUser(
    userId: string,
    patch: { status?: UserStatus; isAdmin?: boolean; displayName?: string },
  ) {
    const doc = await this.userModel.findById(new Types.ObjectId(userId)).exec();
    if (!doc) throw new NotFoundException('User not found');
    if (patch.status) doc.status = patch.status;
    if (typeof patch.isAdmin === 'boolean') doc.isAdmin = patch.isAdmin;
    if (typeof patch.displayName === 'string') doc.displayName = patch.displayName.trim() || undefined;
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
    return (rows as any[]).map((u) => ({
      userId: u._id.toString(),
      email: u.email,
      displayName: u.displayName || u.username || u.email,
      mining: u.mining ?? { balance: 0, tapCount: 0, ownedTier: 0 },
    }));
  }

  async updateMining(
    userId: string,
    state: {
      balance?: number;
      tokenBalances?: { NWC: number; USDC: number; BTC: number };
      ldpBalance?: number;
      tapCount: number;
      ownedTier: number;
    },
  ) {
    const user = await this.userModel.findById(new Types.ObjectId(userId)).exec();
    if (!user) throw new NotFoundException('User not found');
    const prev = user.mining ?? { purchasedBoosterIds: [] as string[] };
    const nwc = Math.max(
      0,
      Number(state.tokenBalances?.NWC ?? state.balance ?? (prev as any).tokenBalances?.NWC ?? prev.balance ?? 0),
    );
    const tokenBalances = {
      NWC: nwc,
      USDC: Math.max(0, Number(state.tokenBalances?.USDC ?? (prev as any).tokenBalances?.USDC ?? 0)),
      BTC: Math.max(0, Number(state.tokenBalances?.BTC ?? (prev as any).tokenBalances?.BTC ?? 0)),
    };
    user.mining = {
      ...prev,
      balance: nwc,
      tokenBalances,
      ldpBalance: Math.max(0, Number(state.ldpBalance ?? (prev as any).ldpBalance ?? 0)),
      tapCount: Math.max(0, Math.floor(state.tapCount)),
      ownedTier: Math.min(5, Math.max(0, Math.floor(state.ownedTier))),
      purchasedBoosterIds: Array.isArray(prev.purchasedBoosterIds) ? prev.purchasedBoosterIds : [],
      updatedAt: new Date(),
    };
    await user.save();
    return { userId: user._id.toString(), mining: user.mining };
  }

  async getChatDirectoryForAdmin(adminUserId: string) {
    return this.chatService.getDirectory(adminUserId);
  }

  async openConversationWithUser(adminUserId: string, userId: string) {
    const conv = await this.chatService.getOrCreateConversationForPair(adminUserId, userId);
    return this.chatService.toConversationSummary(conv, adminUserId);
  }

  async listMyConversations(adminUserId: string) {
    return this.chatService.getConversations(adminUserId);
  }

  async getMessages(conversationId: string, adminUserId: string) {
    return this.chatService.getMessages(conversationId, adminUserId);
  }

  async sendMessage(conversationId: string, adminUserId: string, text: string) {
    return this.chatService.sendMessage(conversationId, adminUserId, text);
  }

  async listMiningBoosters() {
    return this.miningService.listBoosters();
  }

  async createMiningBooster(dto: CreateMiningBoosterDto) {
    return this.miningService.adminCreateBooster(dto);
  }

  async updateMiningBooster(id: string, dto: UpdateMiningBoosterDto) {
    return this.miningService.adminUpdateBooster(id, dto);
  }

  async deleteMiningBooster(id: string) {
    return this.miningService.adminDeleteBooster(id);
  }

  async listMiningRankTiers() {
    return this.miningService.listRankTiersAdmin();
  }

  async createMiningRankTier(dto: CreateMiningRankTierDto) {
    return this.miningService.adminCreateRankTier(dto);
  }

  async updateMiningRankTier(id: string, dto: UpdateMiningRankTierDto) {
    return this.miningService.adminUpdateRankTier(id, dto);
  }

  async getMiningPerTapConfig() {
    return this.miningService.getPerTapConfig();
  }

  async updateMiningPerTapConfig(dto: UpdateMiningPerTapConfigDto) {
    return this.miningService.adminUpdatePerTapConfig(dto);
  }

  async listStakingPlans() {
    return this.stakingService.listPlans(true);
  }

  async createStakingPlan(dto: CreateStakingPlanDto) {
    return this.stakingService.adminCreatePlan(dto);
  }

  async updateStakingPlan(id: string, dto: UpdateStakingPlanDto) {
    return this.stakingService.adminUpdatePlan(id, dto);
  }

  async deleteStakingPlan(id: string) {
    return this.stakingService.adminDeletePlan(id);
  }

  async listStakingPositions() {
    return this.stakingService.adminListPositions();
  }

  async updateStakingPositionStatus(id: string, dto: UpdateStakingPositionStatusDto) {
    return this.stakingService.adminUpdatePositionStatus(id, dto);
  }
}
