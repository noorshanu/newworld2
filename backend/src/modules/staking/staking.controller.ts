import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import { CreateStakePositionDto } from '@modules/staking/dto/staking.dto';
import { StakingService } from '@modules/staking/staking.service';

type JwtUser = { userId: string; sid: string; jti: string };

@Controller('staking')
@UseGuards(JwtAuthGuard)
export class StakingController {
  constructor(private readonly stakingService: StakingService) {}

  @Get('plans')
  plans() {
    return this.stakingService.listPlans(false);
  }

  @Get('positions')
  positions(@Req() req: Request & { user: JwtUser }) {
    return this.stakingService.listMyPositions(req.user.userId);
  }

  @Post('positions')
  createPosition(@Req() req: Request & { user: JwtUser }, @Body() dto: CreateStakePositionDto) {
    return this.stakingService.createPosition(req.user.userId, dto);
  }
}
