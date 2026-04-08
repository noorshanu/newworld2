import { Module } from '@nestjs/common';
import { MongoModule } from '@database/mongo/mongo.module';
import { AuthModule } from '@modules/auth/auth.module';
import { UserModule } from '@modules/user/user.module';
import { WalletModule } from '@modules/wallet/wallet.module';
import { LedgerModule } from '@modules/ledger/ledger.module';
import { SecurityModule } from '@modules/security/security.module';
import { ChatModule } from '@modules/chat/chat.module';
import { MiningModule } from '@modules/mining/mining.module';
import { StakingModule } from '@modules/staking/staking.module';
import { AdminModule } from '@modules/admin/admin.module';

@Module({
  imports: [
    MongoModule,
    SecurityModule,
    AuthModule,
    ChatModule,
    AdminModule,
    UserModule,
    MiningModule,
    StakingModule,
    WalletModule,
    LedgerModule,
  ],
})
export class AppModule {}

