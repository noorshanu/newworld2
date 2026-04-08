import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '@modules/auth/auth.module';
import { User, UserSchema } from '@database/schemas/user.schema';
import { MiningBooster, MiningBoosterSchema } from '@database/schemas/mining-booster.schema';
import { MiningRankTier, MiningRankTierSchema } from '@database/schemas/mining-rank-tier.schema';
import { MiningConfig, MiningConfigSchema } from '@database/schemas/mining-config.schema';
import { MiningController } from '@modules/mining/mining.controller';
import { MiningRepository } from '@modules/mining/mining.repository';
import { MiningService } from '@modules/mining/mining.service';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: MiningBooster.name, schema: MiningBoosterSchema },
      { name: MiningRankTier.name, schema: MiningRankTierSchema },
      { name: MiningConfig.name, schema: MiningConfigSchema },
    ]),
  ],
  controllers: [MiningController],
  providers: [MiningRepository, MiningService],
  exports: [MiningService],
})
export class MiningModule {}
