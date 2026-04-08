import { IsIn, IsOptional } from 'class-validator';

import { WalletAsset } from '@modules/wallet/interfaces/wallet.interfaces';

export class GetWalletBalanceDto {
  @IsOptional()
  @IsIn(['USDT', 'BTC', 'ETH', 'LDP'] satisfies WalletAsset[])
  asset?: WalletAsset;
}

export class CreateCustodialWalletDto {
  @IsIn(['evm', 'solana'])
  chain!: 'evm' | 'solana';
}
