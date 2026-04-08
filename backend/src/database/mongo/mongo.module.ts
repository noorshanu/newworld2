import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { env } from '../../common/config/env';

@Module({
  imports: [
    MongooseModule.forRoot(env.MONGODB_URI, {
      // Production-safe defaults
      autoIndex: env.NODE_ENV !== 'production',
      maxPoolSize: 20,
    }),
  ],
})
export class MongoModule {}

