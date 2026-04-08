import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateStakePositionDto {
  @IsString()
  planId!: string;

  @IsNumber()
  @Min(0.00000001)
  amount!: number;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  walletAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  txHash?: string;
}

export class CreateStakingPlanDto {
  @IsString()
  @MaxLength(80)
  name!: string;

  @IsString()
  @IsIn(['NWC', 'USDC', 'BTC'])
  asset!: 'NWC' | 'USDC' | 'BTC';

  @IsNumber()
  @Min(1)
  durationDays!: number;

  @IsNumber()
  @Min(0)
  apy!: number;

  @IsNumber()
  @Min(0)
  minAmount!: number;
}

export class UpdateStakingPlanDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsString()
  @IsIn(['NWC', 'USDC', 'BTC'])
  asset?: 'NWC' | 'USDC' | 'BTC';

  @IsOptional()
  @IsNumber()
  @Min(1)
  durationDays?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  apy?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minAmount?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateStakingPositionStatusDto {
  @IsString()
  @IsIn(['PENDING', 'ACTIVE', 'REJECTED', 'UNSTAKED'])
  status!: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'UNSTAKED';
}
