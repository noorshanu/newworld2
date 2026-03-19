import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class InternalTransferDto {
  @IsString()
  @IsNotEmpty()
  recipient!: string; // username or email

  @IsString()
  @IsNotEmpty()
  asset!: string; // will validate in ledger service later

  @IsNumber()
  @Min(0.00000001)
  amount!: number;

  @IsOptional()
  @IsString()
  referenceId?: string;
}

