import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import {
  AdminSendMessageDto,
  AdminStartChatDto,
  CreateMiningBoosterDto,
  CreateMiningRankTierDto,
  CreateStakingPlanDto,
  AdminUpdateMiningDto,
  UpdateMiningBoosterDto,
  UpdateMiningPerTapConfigDto,
  UpdateMiningRankTierDto,
  UpdateStakingPlanDto,
  UpdateStakingPositionStatusDto,
  AdminUpdateUserDto,
} from '@modules/admin/admin.dto';
import { AdminService } from '@modules/admin/admin.service';

type JwtUser = { userId: string; sid: string; jti: string; isAdmin?: boolean };

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async users(
    @Req() req: Request & { user: JwtUser },
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('isAdmin') isAdmin?: string,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listUsers({ search, status, isAdmin });
  }

  @Patch('users/:id')
  async updateUser(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateUser(id, dto);
  }

  @Get('mining/users')
  async miningUsers(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listMiningUsers();
  }

  @Patch('mining/users/:id')
  async updateMining(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: AdminUpdateMiningDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateMining(id, dto);
  }

  @Get('mining/config')
  async miningConfig(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.getMiningPerTapConfig();
  }

  @Patch('mining/config')
  async updateMiningConfig(
    @Req() req: Request & { user: JwtUser },
    @Body() dto: UpdateMiningPerTapConfigDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateMiningPerTapConfig(dto);
  }

  @Get('mining/boosters')
  async miningBoosters(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listMiningBoosters();
  }

  @Post('mining/boosters')
  async createMiningBooster(
    @Req() req: Request & { user: JwtUser },
    @Body() dto: CreateMiningBoosterDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.createMiningBooster(dto);
  }

  @Patch('mining/boosters/:id')
  async updateMiningBooster(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: UpdateMiningBoosterDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateMiningBooster(id, dto);
  }

  @Delete('mining/boosters/:id')
  async deleteMiningBooster(@Req() req: Request & { user: JwtUser }, @Param('id') id: string) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.deleteMiningBooster(id);
  }

  @Get('mining/ranks')
  async miningRanks(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listMiningRankTiers();
  }

  @Post('mining/ranks')
  async createMiningRank(
    @Req() req: Request & { user: JwtUser },
    @Body() dto: CreateMiningRankTierDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.createMiningRankTier(dto);
  }

  @Patch('mining/ranks/:id')
  async updateMiningRank(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: UpdateMiningRankTierDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateMiningRankTier(id, dto);
  }

  @Get('staking/plans')
  async stakingPlans(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listStakingPlans();
  }

  @Post('staking/plans')
  async createStakingPlan(@Req() req: Request & { user: JwtUser }, @Body() dto: CreateStakingPlanDto) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.createStakingPlan(dto);
  }

  @Patch('staking/plans/:id')
  async updateStakingPlan(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: UpdateStakingPlanDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateStakingPlan(id, dto);
  }

  @Delete('staking/plans/:id')
  async deleteStakingPlan(@Req() req: Request & { user: JwtUser }, @Param('id') id: string) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.deleteStakingPlan(id);
  }

  @Get('staking/positions')
  async stakingPositions(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listStakingPositions();
  }

  @Patch('staking/positions/:id/status')
  async updateStakingPositionStatus(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: UpdateStakingPositionStatusDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.updateStakingPositionStatus(id, dto);
  }

  @Get('chat/users')
  async chatUsers(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.getChatDirectoryForAdmin(req.user.userId);
  }

  @Post('chat/open')
  async openChat(@Req() req: Request & { user: JwtUser }, @Body() dto: AdminStartChatDto) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.openConversationWithUser(req.user.userId, dto.userId);
  }

  @Get('chat/conversations')
  async myConversations(@Req() req: Request & { user: JwtUser }) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.listMyConversations(req.user.userId);
  }

  @Get('chat/conversations/:id/messages')
  async messages(@Req() req: Request & { user: JwtUser }, @Param('id') id: string) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.getMessages(id, req.user.userId);
  }

  @Post('chat/conversations/:id/messages')
  async sendMessage(
    @Req() req: Request & { user: JwtUser },
    @Param('id') id: string,
    @Body() dto: AdminSendMessageDto,
  ) {
    await this.adminService.assertAdmin(req.user.userId);
    return this.adminService.sendMessage(id, req.user.userId, dto.text);
  }
}
