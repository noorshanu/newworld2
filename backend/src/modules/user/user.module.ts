import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserController } from '@modules/user/controller/user.controller';
import { UserRepository } from '@modules/user/repository/user.repository';
import { UserService } from '@modules/user/service/user.service';
import { User, UserSchema } from '@database/schemas/user.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  controllers: [UserController],
  providers: [UserRepository, UserService],
  exports: [UserService],
})
export class UserModule {}

