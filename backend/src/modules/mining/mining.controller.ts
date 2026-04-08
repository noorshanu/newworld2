import { Body, Controller, Get, Param, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import { BridgeMiningTokenDto, SaveMiningStateDto } from '@modules/mining/dto/mining.dto';
import { MiningService } from '@modules/mining/mining.service';

type JwtUser = { userId: string; sid: string; jti: string };

@Controller('mining')
@UseGuards(JwtAuthGuard)
export class MiningController {
  constructor(private readonly miningService: MiningService) {}

  @Get('state')
  getState(@Req() req: Request & { user: JwtUser }) {
    return this.miningService.getState(req.user.userId);
  }

  @Put('state')
  saveState(@Body() dto: SaveMiningStateDto, @Req() req: Request & { user: JwtUser }) {
    return this.miningService.saveState(req.user.userId, dto);
  }

  @Get('config')
  config() {
    return this.miningService.getPerTapConfig();
  }

  @Get('boosters')
  boosters() {
    return this.miningService.listBoosters();
  }

  @Get('ranks')
  ranks() {
    return this.miningService.listRankTiersPublic();
  }

  @Put('boosters/:id/buy')
  buyBooster(@Req() req: Request & { user: JwtUser }, @Param('id') id: string) {
    return this.miningService.buyBooster(req.user.userId, id);
  }

  @Put('boosters/:id/activate')
  activateBooster(@Req() req: Request & { user: JwtUser }, @Param('id') id: string) {
    return this.miningService.activateBooster(req.user.userId, id);
  }

  @Put('bridge')
  bridge(@Req() req: Request & { user: JwtUser }, @Body() dto: BridgeMiningTokenDto) {
    return this.miningService.bridgeTokenToLdp(req.user.userId, dto);
  }
}
