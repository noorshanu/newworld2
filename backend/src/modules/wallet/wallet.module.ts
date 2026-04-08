import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '@modules/auth/auth.module';
import { CustodialWallet, CustodialWalletSchema } from '@database/schemas/custodial-wallet.schema';
import { WalletController } from '@modules/wallet/controller/wallet.controller';
import { WalletRepository } from '@modules/wallet/repository/wallet.repository';
import { WalletService } from '@modules/wallet/service/wallet.service';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([{ name: CustodialWallet.name, schema: CustodialWalletSchema }]),
  ],
  controllers: [WalletController],
  providers: [WalletRepository, WalletService],
  exports: [WalletService],
})
export class WalletModule {}
