import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InfluxDB, Point } from '@influxdata/influxdb-client';
import { QueryApi, WriteApi } from '@influxdata/influxdb-client';

export interface TelemetryData {
  sensorTag: string;
  value: number | string | boolean;
  quality?: string;
  timestamp?: Date;
  tags?: Record<string, string>;
}

export interface TelemetryQuery {
  sensorTag: string;
  start: string;
  stop?: string;
  aggregation?: 'raw' | 'mean' | 'min' | 'max' | 'sum' | 'count';
  window?: string;
}

@Injectable()
export class InfluxDBService {
  private readonly logger = new Logger(InfluxDBService.name);
  private readonly queryApi: QueryApi;
  private readonly bucket: string;
  private readonly bucketAggregates: string;
  private readonly bucketEvents: string;
  private readonly org: string;

  constructor(
    private readonly influxDB: InfluxDB,
    private readonly configService: ConfigService,
  ) {
    this.queryApi = this.influxDB.getQueryApi(this.configService.get('INFLUXDB_ORG', 'bi_service'));
    this.bucket = this.configService.get('INFLUXDB_BUCKET', 'telemetry');
    this.bucketAggregates = this.configService.get('INFLUXDB_BUCKET_AGGREGATES', 'aggregates');
    this.bucketEvents = this.configService.get('INFLUXDB_BUCKET_EVENTS', 'events');
    this.org = this.configService.get('INFLUXDB_ORG', 'bi_service');
  }

  /**
   * Запись точки телеметрии
   */
  async writeTelemetry(data: TelemetryData): Promise<void> {
    const writeApi = this.influxDB.getWriteApi(this.org, this.bucket, {
      defaultTags: { source: 'bi-backend' },
    });

    const point = new Point('telemetry')
      .tag('sensor_tag', data.sensorTag)
      .tag('quality', data.quality || 'good')
      .timestamp(data.timestamp || new Date());

    if (typeof data.value === 'number') {
      point.floatField('value', data.value);
    } else if (typeof data.value === 'boolean') {
      point.intField('value', data.value ? 1 : 0);
    } else {
      point.stringField('value', data.value);
    }

    // Дополнительные теги
    if (data.tags) {
      Object.entries(data.tags).forEach(([key, val]) => {
        point.tag(key, val);
      });
    }

    writeApi.writePoint(point);

    try {
      await writeApi.close();
    } catch (error) {
      this.logger.error(`Error writing telemetry for ${data.sensorTag}`, error);
      throw error;
    }
  }

  /**
   * Пакетная запись телеметрии
   */
  async writeBatchTelemetry(dataArray: TelemetryData[]): Promise<void> {
    const writeApi = this.influxDB.getWriteApi(this.org, this.bucket, {
      defaultTags: { source: 'bi-backend' },
    });

    dataArray.forEach((data) => {
      const point = new Point('telemetry')
        .tag('sensor_tag', data.sensorTag)
        .tag('quality', data.quality || 'good')
        .timestamp(data.timestamp || new Date());

      if (typeof data.value === 'number') {
        point.floatField('value', data.value);
      } else if (typeof data.value === 'boolean') {
        point.intField('value', data.value ? 1 : 0);
      } else {
        point.stringField('value', data.value);
      }

      if (data.tags) {
        Object.entries(data.tags).forEach(([key, val]) => {
          point.tag(key, val);
        });
      }

      writeApi.writePoint(point);
    });

    try {
      await writeApi.close();
    } catch (error) {
      this.logger.error('Error writing batch telemetry', error);
      throw error;
    }
  }

  /**
   * Запрос телеметрии за период
   */
  async queryTelemetry(query: TelemetryQuery): Promise<any[]> {
    const fluxQuery = `
      from(bucket: "${this.bucket}")
        |> range(start: ${query.start}, stop: ${query.stop || 'now()'})
        |> filter(fn: (r) => r._measurement == "telemetry")
        |> filter(fn: (r) => r.sensor_tag == "${query.sensorTag}")
        ${query.aggregation && query.aggregation !== 'raw' ? `
        |> aggregateWindow(every: ${query.window || '1m'}, fn: ${query.aggregation}, createEmpty: false)
        ` : ''}
        |> yield(name: "${query.aggregation || 'raw'}")
    `;

    return this.executeFluxQuery(fluxQuery);
  }

  /**
   * Сравнение нескольких датчиков
   */
  async compareSensors(
    sensorTags: string[],
    start: string,
    stop?: string,
    aggregation: string = 'mean',
    window: string = '1h',
  ): Promise<any[]> {
    const tags = sensorTags.map((tag) => `r.sensor_tag == "${tag}"`).join(' or ');
    const fluxQuery = `
      from(bucket: "${this.bucket}")
        |> range(start: ${start}, stop: ${stop || 'now()'})
        |> filter(fn: (r) => r._measurement == "telemetry")
        |> filter(fn: (r) => ${tags})
        |> aggregateWindow(every: ${window}, fn: ${aggregation}, createEmpty: false)
        |> yield(name: "compare")
    `;

    return this.executeFluxQuery(fluxQuery);
  }

  /**
   * Последнее значение датчика
   */
  async getLatestValue(sensorTag: string): Promise<any | null> {
    const fluxQuery = `
      from(bucket: "${this.bucket}")
        |> range(start: -24h)
        |> filter(fn: (r) => r._measurement == "telemetry")
        |> filter(fn: (r) => r.sensor_tag == "${sensorTag}")
        |> last()
    `;

    const results = await this.executeFluxQuery(fluxQuery);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Запись события (alarm, command, etc.)
   */
  async writeEvent(eventData: {
    eventType: string;
    buildingId: string;
    systemId?: string;
    equipmentId?: string;
    sensorId?: string;
    data: Record<string, any>;
    timestamp?: Date;
  }): Promise<void> {
    const writeApi = this.influxDB.getWriteApi(this.org, this.bucketEvents, {
      defaultTags: { source: 'bi-backend' },
    });

    const point = new Point('event')
      .tag('event_type', eventData.eventType)
      .tag('building_id', eventData.buildingId)
      .timestamp(eventData.timestamp || new Date());

    if (eventData.systemId) point.tag('system_id', eventData.systemId);
    if (eventData.equipmentId) point.tag('equipment_id', eventData.equipmentId);
    if (eventData.sensorId) point.tag('sensor_id', eventData.sensorId);

    // Данные события как поля
    Object.entries(eventData.data).forEach(([key, value]) => {
      if (typeof value === 'number') {
        point.floatField(key, value);
      } else if (typeof value === 'boolean') {
        point.intField(key, value ? 1 : 0);
      } else if (typeof value === 'string') {
        point.stringField(key, value);
      }
    });

    writeApi.writePoint(point);

    try {
      await writeApi.close();
    } catch (error) {
      this.logger.error(`Error writing event ${eventData.eventType}`, error);
      throw error;
    }
  }

  /**
   * Запись агрегатов
   */
  async writeAggregate(data: {
    sensorTag: string;
    aggregation: string;
    window: string;
    value: number;
    min?: number;
    max?: number;
    count?: number;
    timestamp: Date;
  }): Promise<void> {
    const writeApi = this.influxDB.getWriteApi(this.org, this.bucketAggregates, {
      defaultTags: { source: 'bi-backend' },
    });

    const point = new Point('aggregate')
      .tag('sensor_tag', data.sensorTag)
      .tag('aggregation', data.aggregation)
      .tag('window', data.window)
      .timestamp(data.timestamp);

    point.floatField('value', data.value);
    if (data.min !== undefined) point.floatField('min', data.min);
    if (data.max !== undefined) point.floatField('max', data.max);
    if (data.count !== undefined) point.intField('count', data.count);

    writeApi.writePoint(point);

    try {
      await writeApi.close();
    } catch (error) {
      this.logger.error(`Error writing aggregate for ${data.sensorTag}`, error);
      throw error;
    }
  }

  /**
   * Выполнение Flux запроса
   */
  private async executeFluxQuery(fluxQuery: string): Promise<any[]> {
    const results: any[] = [];

    try {
      await this.queryApi.queryRows(fluxQuery, {
        next(row: any, tableMeta: any) {
          const o = tableMeta.toObject(row);
          results.push({
            time: o._time,
            sensorTag: o.sensor_tag,
            field: o._field,
            value: o._value,
            ...o,
          });
        },
        error: (error: Error) => {
          this.logger.error('Flux query error', error);
        },
        complete: () => {
          // Завершено
        },
      });
    } catch (error) {
      this.logger.error('Flux query execution failed', error);
      throw error;
    }

    return results;
  }

  /**
   * Удаление данных (для тестов)
   */
  async deleteData(start: string, stop: string, predicate: string): Promise<void> {
    const writeApi = this.influxDB.getWriteApi(this.org, this.bucket);
    await writeApi.delete(start, stop, predicate);
    await writeApi.close();
  }
}
