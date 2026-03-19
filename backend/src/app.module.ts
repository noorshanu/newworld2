import { Module } from '@nestjs/common';
import { MongoModule } from '@database/mongo/mongo.module';
import { RedisModule } from '@database/redis/redis.module';
import { AuthModule } from '@modules/auth/auth.module';
import { UserModule } from '@modules/user/user.module';
import { WalletModule } from '@modules/wallet/wallet.module';
import { LedgerModule } from '@modules/ledger/ledger.module';
import { SecurityModule } from '@modules/security/security.module';

@Module({
  imports: [
    MongoModule,
    RedisModule,
    SecurityModule,
    AuthModule,
    UserModule,
    WalletModule,
    LedgerModule,
  ],
})
export class AppModule {}

