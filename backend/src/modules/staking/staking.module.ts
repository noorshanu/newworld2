import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '@modules/auth/auth.module';
import { StakingPlan, StakingPlanSchema } from '@database/schemas/staking-plan.schema';
import { StakingPosition, StakingPositionSchema } from '@database/schemas/staking-position.schema';
import { User, UserSchema } from '@database/schemas/user.schema';
import { StakingController } from '@modules/staking/staking.controller';
import { StakingService } from '@modules/staking/staking.service';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: StakingPlan.name, schema: StakingPlanSchema },
      { name: StakingPosition.name, schema: StakingPositionSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [StakingController],
  providers: [StakingService],
  exports: [StakingService],
})
export class StakingModule {}
