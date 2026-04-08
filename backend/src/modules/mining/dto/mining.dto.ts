import { IsInt, IsObject, Max, Min, ValidateNested } from 'class-validator';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class MiningTokenBalancesDto {
  @IsNumber()
  @Min(0)
  NWC!: number;

  @IsNumber()
  @Min(0)
  USDC!: number;

  @IsNumber()
  @Min(0)
  BTC!: number;
}

export class SaveMiningStateDto {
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

export class UpdateMiningPerTapConfigDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  NWC?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  USDC?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  BTC?: number;
}

export class BridgeMiningTokenDto {
  @IsString()
  @IsIn(['NWC', 'USDC', 'BTC'])
  token!: 'NWC' | 'USDC' | 'BTC';

  @IsNumber()
  @Min(0.00000001)
  amount!: number;
}

export class CreateMiningBoosterDto {
  @IsString()
  @MaxLength(80)
  name!: string;

  @IsInt()
  @Min(1)
  bonusPerTap!: number;

  @IsInt()
  @Min(0)
  cost!: number;

  @IsNumber()
  @Min(1)
  durationHours!: number;
}

export class UpdateMiningBoosterDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  bonusPerTap?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  durationHours?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateMiningRankTierDto {
  @IsString()
  @MaxLength(64)
  name!: string;

  @IsInt()
  @Min(0)
  minMinedBalance!: number;

  @IsInt()
  @Min(0)
  bonusPerTap!: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateMiningRankTierDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  minMinedBalance?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  bonusPerTap?: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
