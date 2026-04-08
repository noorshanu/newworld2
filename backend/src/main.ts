import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { env } from '@common/config/env';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { RequestLoggingInterceptor } from '@common/interceptors/request-logging.interceptor';

// Use UTC process timezone to avoid locale-dependent drift in logs/date rendering.
process.env.TZ = 'UTC';

async function bootstrap() {
  const verboseBoot = process.env.NEST_DEBUG === '1';
  const logLevels: ('error' | 'warn' | 'log' | 'debug' | 'verbose')[] = verboseBoot
    ? ['error', 'warn', 'log', 'debug', 'verbose']
    : ['error', 'warn'];

  const app = await NestFactory.create(AppModule, {
    logger: logLevels,
  });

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
  if (verboseBoot) {
    Logger.log(`API ready · http://localhost:${env.PORT}`);
  } else {
    // One line; Nest `log` level is off in quiet mode (no route-map spam).
    console.log(`API · http://localhost:${env.PORT}`);
  }
}

bootstrap();

