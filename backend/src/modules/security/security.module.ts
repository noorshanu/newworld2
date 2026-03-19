import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SecurityEvent, SecurityEventSchema } from '@database/schemas/security-event.schema';
import { SecurityController } from '@modules/security/controller/security.controller';
import { SecurityService } from '@modules/security/service/security.service';
import { SecurityRepository } from '@modules/security/repository/security.repository';
import { RateLimitMiddleware } from '@modules/security/middleware/rate-limit.middleware';

@Module({
  imports: [MongooseModule.forFeature([{ name: SecurityEvent.name, schema: SecurityEventSchema }])],
  controllers: [SecurityController],
  providers: [SecurityRepository, SecurityService, RateLimitMiddleware],
  exports: [SecurityService],
})
export class SecurityModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RateLimitMiddleware)
      .forRoutes(
        { path: 'auth/register', method: RequestMethod.POST },
        { path: 'auth/login', method: RequestMethod.POST },
      );
  }
}

