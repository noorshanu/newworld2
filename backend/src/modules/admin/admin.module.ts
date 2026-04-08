import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '@modules/auth/auth.module';
import { ChatModule } from '@modules/chat/chat.module';
import { MiningModule } from '@modules/mining/mining.module';
import { StakingModule } from '@modules/staking/staking.module';
import { User, UserSchema } from '@database/schemas/user.schema';
import { AdminController } from '@modules/admin/admin.controller';
import { AdminService } from '@modules/admin/admin.service';

@Module({
  imports: [
    AuthModule,
    ChatModule,
    MiningModule,
    StakingModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
