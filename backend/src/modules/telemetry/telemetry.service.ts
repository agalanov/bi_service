import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SensorCurrentValue } from './entities/sensor-current-value.entity';
import { InfluxDBService, TelemetryData, TelemetryQuery } from '../../shared/services/influxdb.service';
import { DataQuality } from '../../common/enums/bms.enum';

export interface TelemetryWriteDto {
  sensorTag: string;
  value: number | string | boolean;
  quality?: string;
  timestamp?: string;
  buildingId?: string;
  systemId?: string;
  equipmentId?: string;
}

export interface TelemetryQueryDto {
  sensorTag: string;
  start: string;
  stop?: string;
  aggregation?: 'raw' | 'mean' | 'min' | 'max' | 'sum';
  window?: string;
}

@Injectable()
export class TelemetryService {
  constructor(
    @InjectRepository(SensorCurrentValue)
    private readonly currentRepo: Repository<SensorCurrentValue>,
    private readonly influxDBService: InfluxDBService,
  ) {}

  async writeTelemetry(dto: TelemetryWriteDto): Promise<void> {
    const data: TelemetryData = {
      sensorTag: dto.sensorTag,
      value: dto.value,
      quality: dto.quality || 'good',
      timestamp: dto.timestamp ? new Date(dto.timestamp) : undefined,
      tags: {
        building_id: dto.buildingId || '',
        system_id: dto.systemId || '',
        equipment_id: dto.equipmentId || '',
      },
    };

    await this.influxDBService.writeTelemetry(data);
  }

  async updateCurrentValue(sensorTag: string, value: number | string | boolean, quality?: string): Promise<void> {
    let current = await this.currentRepo.findOne({ where: { sensor: { tag: sensorTag } as any } });

    if (!current) {
      current = new SensorCurrentValue();
      current.sensorId = sensorTag as any; // Нужно найти sensor по тегу
    }

    if (typeof value === 'number') {
      current.value = value;
    } else if (typeof value === 'boolean') {
      current.booleanValue = value;
    } else {
      current.stringValue = value;
    }

    current.quality = (quality as DataQuality) || DataQuality.GOOD;
    current.timestamp = new Date();

    await this.currentRepo.save(current);
  }

  async queryTelemetry(dto: TelemetryQueryDto): Promise<any[]> {
    return this.influxDBService.queryTelemetry({
      sensorTag: dto.sensorTag,
      start: dto.start,
      stop: dto.stop,
      aggregation: dto.aggregation,
      window: dto.window,
    });
  }

  async getLatestValue(sensorTag: string): Promise<any> {
    return this.influxDBService.getLatestValue(sensorTag);
  }

  async getCurrentValuesByBuilding(buildingId: string): Promise<SensorCurrentValue[]> {
    return this.currentRepo.find({
      where: { sensor: { buildingId } as any },
      relations: ['sensor'],
    });
  }
}
