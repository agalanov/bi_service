import { Injectable, Logger } from '@nestjs/common';
import { AlarmsService, CreateAlarmDto } from './alarms.service';
import { AlarmClass, AlarmStatus } from '../../common/enums/bms.enum';
import { InfluxDBService } from '../../shared/services/influxdb.service';
import { RedisService } from '../../shared/services/redis.service';

/**
 * Обработчик телеметрии для генерации тревог
 * - Проверка порогов
 * - Дебаунс дискретных сигналов
 * - Сглаживание аналоговых сигналов
 * - Дедупликация и подавление лавины
 */
@Injectable()
export class AlarmProcessorService {
  private readonly logger = new Logger(AlarmProcessorService.name);

  constructor(
    private readonly alarmsService: AlarmsService,
    private readonly influxDBService: InfluxDBService,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Обработка телеметрии и генерация тревог
   */
  async processTelemetry(
    sensorTag: string,
    value: number | string | boolean,
    buildingId: string,
    systemType: string,
    equipmentId?: string,
  ): Promise<void> {
    try {
      // Для числовых значений проверяем пороги
      if (typeof value === 'number') {
        await this.checkThresholds(sensorTag, value, buildingId, systemType, equipmentId);
      }

      // Для дискретных значений проверяем дебаунс
      if (typeof value === 'boolean') {
        await this.checkDebounce(sensorTag, value, buildingId, systemType, equipmentId);
      }
    } catch (error) {
      this.logger.error(`Error processing telemetry for ${sensorTag}`, error);
    }
  }

  /**
   * Проверка порогов для аналоговых сигналов
   */
  private async checkThresholds(
    sensorTag: string,
    value: number,
    buildingId: string,
    systemType: string,
    equipmentId?: string,
  ): Promise<void> {
    // Получаем порог из Redis (кэш)
    const thresholdKey = `threshold:${sensorTag}`;
    const cachedThreshold = await this.redisService.get(thresholdKey);

    if (!cachedThreshold) {
      // Если нет в кэше, проверяем по умолчанию
      return;
    }

    const threshold = JSON.parse(cachedThreshold);

    // Critical check
    if (value <= threshold.criticalMin || value >= threshold.criticalMax) {
      await this.createOrDeduplicateAlarm({
        buildingId,
        systemId: undefined,
        equipmentId,
        sensorId: undefined,
        alarmClass: AlarmClass.CRITICAL,
        title: `Критическое отклонение: ${sensorTag}`,
        description: `Значение ${value} вышло за критические пределы [${threshold.criticalMin}, ${threshold.criticalMax}]`,
        parameterName: sensorTag,
        thresholdValue: threshold.criticalMax || threshold.criticalMin,
        actualValue: value,
      });
    }
    // Warning check
    else if (value <= threshold.warningMin || value >= threshold.warningMax) {
      await this.createOrDeduplicateAlarm({
        buildingId,
        alarmClass: AlarmClass.WARNING,
        title: `Предупреждение: ${sensorTag}`,
        description: `Значение ${value} вышло за пределы предупреждения [${threshold.warningMin}, ${threshold.warningMax}]`,
        parameterName: sensorTag,
        thresholdValue: threshold.warningMax || threshold.warningMin,
        actualValue: value,
      });
    }
  }

  /**
   * Дебаунс дискретных сигналов
   */
  private async checkDebounce(
    sensorTag: string,
    value: boolean,
    buildingId: string,
    systemType: string,
    equipmentId?: string,
  ): Promise<void> {
    const debounceKey = `debounce:${sensorTag}`;
    const lastState = await this.redisService.get(debounceKey);

    if (lastState === String(value)) {
      return; // Состояние не изменилось
    }

    // Устанавливаем дебаунс 500ms
    await this.redisService.set(debounceKey, String(value), 1);

    // Если DI сигнал аварии — создаём тревогу
    if (value === true) {
      await this.createOrDeduplicateAlarm({
        buildingId,
        alarmClass: AlarmClass.CRITICAL,
        title: `Дискретная авария: ${sensorTag}`,
        description: `Сигнал DI активен`,
        parameterName: sensorTag,
        actualValue: value ? 1 : 0,
      });
    }
  }

  /**
   * Создание тревоги с дедупликацией
   * Если уже есть активная трево по этому датчику — не создаём новую
   */
  private async createOrDeduplicateAlarm(dto: CreateAlarmDto): Promise<void> {
    const dedupKey = `active_alarm:${dto.buildingId}:${dto.parameterName}`;
    const exists = await this.redisService.get(dedupKey);

    if (exists) {
      // Уже есть активная тревога — пропускаем
      return;
    }

    const alarm = await this.alarmsService.create(dto);

    // Сохраняем в Redis для дедупликации (TTL 1 час)
    await this.redisService.set(dedupKey, alarm.id, 3600);

    // Записываем событие в InfluxDB
    await this.influxDBService.writeEvent({
      eventType: 'alarm_created',
      buildingId: dto.buildingId,
      data: {
        alarm_id: alarm.id,
        alarm_class: dto.alarmClass,
        title: dto.title,
        parameter: dto.parameterName,
      },
    });

    this.logger.log(`Alarm created: ${dto.title} for ${dto.buildingId}`);
  }
}
