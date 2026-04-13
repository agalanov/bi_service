import { Module, Global, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InfluxDB } from '@influxdata/influxdb-client';
import { createClient, RedisClientType } from 'redis';
import { InfluxDBService } from './services/influxdb.service';
import { RedisService } from './services/redis.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: InfluxDB,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return new InfluxDB({
          url: configService.get('INFLUXDB_URL', 'http://localhost:8086'),
          token: configService.get('INFLUXDB_TOKEN', 'bi-influxdb-admin-token'),
        });
      },
    },
    {
      provide: 'REDIS_CLIENT',
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const client: RedisClientType = createClient({
          url: `redis://:${configService.get('REDIS_PASSWORD', 'bi_redis_password_2026')}@${configService.get('REDIS_HOST', 'localhost')}:${configService.get('REDIS_PORT', 6379)}`,
        });

        client.on('error', (err) => console.error('Redis Client Error', err));
        await client.connect();
        return client;
      },
    },
    InfluxDBService,
    RedisService,
  ],
  exports: [InfluxDB, InfluxDBService, 'REDIS_CLIENT', RedisService],
})
export class SharedModule {}
