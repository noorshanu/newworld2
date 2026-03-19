import { Injectable, Module, OnModuleDestroy, Logger } from '@nestjs/common';
import { env } from '@common/config/env';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

@Injectable()
class RedisClientProvider implements OnModuleDestroy {
  private readonly logger = new Logger(RedisClientProvider.name);
  public readonly client: Redis;

  constructor() {
    this.client = new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
      // Leave tls disabled unless you explicitly add it later.
      maxRetriesPerRequest: null,
    });

    this.client.on('error', (err) => {
      this.logger.warn(`Redis error: ${err?.message ?? String(err)}`);
    });
  }

  async onModuleDestroy() {
    try {
      await this.client.quit();
    } catch {
      // ignore
    }
  }
}

@Module({
  providers: [
    RedisClientProvider,
    {
      provide: REDIS_CLIENT,
      useFactory: (provider: RedisClientProvider) => provider.client,
      inject: [RedisClientProvider],
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}

