import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { env } from '@common/config/env';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { RequestLoggingInterceptor } from '@common/interceptors/request-logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: new Logger() });

  // Express-specific setting; Nest typing may not expose `set()` on INestApplication.
  (app as any).set?.('trust proxy', 1);
  app.enableCors({
    origin: true,
    credentials: true,
  });
  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new RequestLoggingInterceptor());

  app.enableShutdownHooks();

  await app.listen(env.PORT);
  Logger.log(`NEWWORLDCHAT V3 backend listening on port ${env.PORT}`);
}

bootstrap();

