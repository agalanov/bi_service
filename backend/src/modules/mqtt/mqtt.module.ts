import { Module, Global, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as mqtt from 'mqtt';
import { MqttService } from './mqtt.service';
import { MqttMessageHandler } from './mqtt-message.handler';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'MQTT_CLIENT',
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const client = mqtt.connect(
          `mqtt://${configService.get('MQTT_HOST', 'localhost')}:${configService.get('MQTT_PORT', 1883)}`,
          {
            clientId: configService.get('MQTT_CLIENT_ID', 'bi-backend'),
            username: configService.get('MQTT_USERNAME', 'bi_mqtt'),
            password: configService.get('MQTT_PASSWORD', 'mqtt_password'),
            clean: true,
            reconnectPeriod: 5000,
            connectTimeout: 30000,
          },
        );

        const logger = new Logger('MQTT');

        client.on('connect', () => {
          logger.log('MQTT broker connected');

          // Подписка на топики телеметрии
          client.subscribe('telemetry/#', { qos: 1 }, (err) => {
            if (err) {
              logger.error('Failed to subscribe to telemetry/#', err);
            } else {
              logger.log('Subscribed to telemetry/#');
            }
          });

          // Подписка на топики статусов
          client.subscribe('status/#', { qos: 1 }, (err) => {
            if (err) {
              logger.error('Failed to subscribe to status/#', err);
            } else {
              logger.log('Subscribed to status/#');
            }
          });

          // Подписка на команды (для обратной связи)
          client.subscribe('commands/#', { qos: 1 }, (err) => {
            if (err) {
              logger.error('Failed to subscribe to commands/#', err);
            }
          });
        });

        client.on('error', (err) => {
          logger.error('MQTT connection error', err);
        });

        client.on('offline', () => {
          logger.warn('MQTT client offline');
        });

        client.on('reconnect', () => {
          logger.log('MQTT client reconnecting...');
        });

        return client;
      },
    },
    MqttService,
    MqttMessageHandler,
  ],
  exports: ['MQTT_CLIENT', MqttService],
})
export class MqttModule {}
