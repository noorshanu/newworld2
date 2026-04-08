import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { UserStatus } from '@database/schemas/user.schema';
import {
  CreateMiningBoosterDto,
  CreateMiningRankTierDto,
  UpdateMiningBoosterDto,
  UpdateMiningRankTierDto,
} from '@modules/mining/dto/mining.dto';
import { MiningTokenBalancesDto, UpdateMiningPerTapConfigDto } from '@modules/mining/dto/mining.dto';
import { IsNumber, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import {
  CreateStakingPlanDto,
  UpdateStakingPlanDto,
  UpdateStakingPositionStatusDto,
} from '@modules/staking/dto/staking.dto';

export class AdminUpdateUserDto {
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @IsBoolean()
  isAdmin?: boolean;

  @IsOptional()
  @IsString()
  displayName?: string;
}

export class AdminUpdateMiningDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  balance?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => MiningTokenBalancesDto)
  tokenBalances?: MiningTokenBalancesDto;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ldpBalance?: number;

  @IsInt()
  @Min(0)
  tapCount!: number;

  @IsInt()
  @Min(0)
  @Max(5)
  ownedTier!: number;
}

export class AdminStartChatDto {
  @IsString()
  userId!: string;
}

export class AdminSendMessageDto {
  @IsString()
  text!: string;
}

export {
  CreateMiningBoosterDto,
  CreateMiningRankTierDto,
  CreateStakingPlanDto,
  UpdateMiningPerTapConfigDto,
  UpdateMiningBoosterDto,
  UpdateMiningRankTierDto,
  UpdateStakingPlanDto,
  UpdateStakingPositionStatusDto,
};
