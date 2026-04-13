import { Injectable, Logger, Inject, OnModuleInit } from '@nestjs/common';
import { MqttClient } from 'mqtt';
import { TelemetryService } from '../telemetry/telemetry.service';
import { AlarmProcessorService } from '../alarms/alarm-processor.service';

export interface MqttTelemetryMessage {
  sensorTag: string;
  value: number | string | boolean;
  timestamp?: string;
  quality?: string;
  buildingId?: string;
  systemId?: string;
  equipmentId?: string;
}

@Injectable()
export class MqttMessageHandler implements OnModuleInit {
  private readonly logger = new Logger(MqttMessageHandler.name);
  private messageCount = 0;

  constructor(
    @Inject('MQTT_CLIENT') private readonly client: MqttClient,
    private readonly telemetryService: TelemetryService,
    private readonly alarmProcessor: AlarmProcessorService,
  ) {}

  async onModuleInit() {
    // Обработка входящих сообщений
    this.client.on('message', async (topic: string, payload: Buffer) => {
      try {
        await this.handleMessage(topic, payload);
      } catch (error) {
        this.logger.error(`Error handling MQTT message from ${topic}`, error);
      }
    });

    this.logger.log('MQTT message handler initialized');
  }

  /**
   * Обработка входящего MQTT сообщения
   */
  private async handleMessage(topic: string, payload: Buffer): Promise<void> {
    this.messageCount++;

    // Логирование каждые 1000 сообщений
    if (this.messageCount % 1000 === 0) {
      this.logger.log(`Processed ${this.messageCount} messages`);
    }

    try {
      const message = JSON.parse(payload.toString());

      if (topic.startsWith('telemetry/')) {
        await this.handleTelemetry(topic, message);
      } else if (topic.startsWith('status/')) {
        await this.handleStatus(topic, message);
      }
    } catch (error) {
      this.logger.error(`Failed to parse message from ${topic}: ${payload.toString()}`, error);
    }
  }

  /**
   * Обработка телеметрии
   * Формат топика: telemetry/{buildingId}/{systemType}/{equipmentId}/{sensorTag}
   */
  private async handleTelemetry(topic: string, message: any): Promise<void> {
    const topicParts = topic.split('/');
    // telemetry/buildingId/systemType/equipmentId/sensorTag

    if (topicParts.length < 5) {
      this.logger.warn(`Invalid telemetry topic format: ${topic}`);
      return;
    }

    const [_, buildingId, systemType, equipmentId, sensorTag] = topicParts;

    // Валидация тега датчика
    if (!message.sensorTag && !sensorTag) {
      this.logger.warn(`Missing sensor tag in message: ${JSON.stringify(message)}`);
      return;
    }

    const tag = message.sensorTag || sensorTag;

    // Преобразование в формат телеметрии
    const telemetryData = {
      sensorTag: tag,
      value: message.value,
      quality: message.quality || 'good',
      timestamp: message.timestamp ? new Date(message.timestamp) : undefined,
      tags: {
        building_id: buildingId,
        system_type: systemType,
        equipment_id: equipmentId,
      },
    };

    // Сохранение телеметрии в InfluxDB
    await this.telemetryService.writeTelemetry(telemetryData);

    // Обновление текущего значения в PostgreSQL
    await this.telemetryService.updateCurrentValue(tag, message.value, telemetryData.quality);

    // Проверка на тревоги
    await this.alarmProcessor.processTelemetry(tag, message.value, buildingId, systemType, equipmentId);
  }

  /**
   * Обработка статусов
   */
  private async handleStatus(topic: string, message: any): Promise<void> {
    this.logger.debug(`Status update: ${topic} - ${JSON.stringify(message)}`);

    // Здесь можно обработать статус edge-шлюза или оборудования
    // Например, обновить статус связи с объектом
  }
}
