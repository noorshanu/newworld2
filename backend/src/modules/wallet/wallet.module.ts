import { Module } from '@nestjs/common';
import { WalletController } from '@modules/wallet/controller/wallet.controller';
import { WalletRepository } from '@modules/wallet/repository/wallet.repository';
import { WalletService } from '@modules/wallet/service/wallet.service';

@Module({
  controllers: [WalletController],
  providers: [WalletRepository, WalletService],
  exports: [WalletService],
})
export class WalletModule {}

