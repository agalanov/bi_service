import { Injectable, Logger, Inject, OnModuleDestroy } from '@nestjs/common';
import { MqttClient } from 'mqtt';
import { ConfigService } from '@nestjs/config';

export interface MqttPublishOptions {
  topic: string;
  message: string | Buffer;
  qos?: 0 | 1 | 2;
  retain?: boolean;
}

@Injectable()
export class MqttService implements OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);

  constructor(
    @Inject('MQTT_CLIENT') private readonly client: MqttClient,
    private readonly configService: ConfigService,
  ) {}

  onModuleDestroy() {
    this.client.end();
  }

  /**
   * Публикация сообщения
   */
  async publish(options: MqttPublishOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.publish(
        options.topic,
        options.message,
        {
          qos: options.qos || this.configService.get('MQTT_QOS', 1),
          retain: options.retain || false,
        },
        (err) => {
          if (err) {
            this.logger.error(`Failed to publish to ${options.topic}`, err);
            reject(err);
          } else {
            resolve();
          }
        },
      );
    });
  }

  /**
   * Публикация команды для edge-шлюза
   */
  async sendCommand(buildingId: string, systemType: string, command: Record<string, any>): Promise<void> {
    const topic = `commands/${buildingId}/${systemType}`;
    const message = JSON.stringify({
      ...command,
      timestamp: new Date().toISOString(),
      source: 'bi-backend',
    });

    await this.publish({ topic, message, qos: 1 });
    this.logger.log(`Command sent to ${topic}: ${message}`);
  }

  /**
   * Публикация уведомления о тревоге
   */
  async publishAlarm(alarmData: Record<string, any>): Promise<void> {
    const topic = `alarms/${alarmData.buildingId || 'unknown'}`;
    await this.publish({ topic, message: JSON.stringify(alarmData), qos: 1 });
  }

  /**
   * Подписка на топик
   */
  async subscribe(topic: string, qos: 0 | 1 | 2 = 1): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.subscribe(topic, { qos }, (err) => {
        if (err) {
          this.logger.error(`Failed to subscribe to ${topic}`, err);
          reject(err);
        } else {
          this.logger.log(`Subscribed to ${topic}`);
          resolve();
        }
      });
    });
  }

  /**
   * Отписка от топика
   */
  async unsubscribe(topic: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.unsubscribe(topic, (err) => {
        if (err) {
          this.logger.error(`Failed to unsubscribe from ${topic}`, err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Проверка подключения
   */
  isConnected(): boolean {
    return this.client.connected;
  }
}
