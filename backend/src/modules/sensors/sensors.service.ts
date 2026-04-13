import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sensor } from './entities/sensor.entity';
import { SignalType } from '../../common/enums/bms.enum';

export interface CreateSensorDto {
  tag: string;
  name: string;
  signalType: SignalType;
  unit?: string;
  minValue?: number;
  maxValue?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  debounceMs?: number;
  smoothingWindowSec?: number;
  equipmentId?: string;
  systemId?: string;
  buildingId?: string;
}

export interface UpdateSensorDto {
  name?: string;
  unit?: string;
  minValue?: number;
  maxValue?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  debounceMs?: number;
  smoothingWindowSec?: number;
  isActive?: boolean;
}

@Injectable()
export class SensorsService {
  constructor(
    @InjectRepository(Sensor)
    private readonly sensorRepo: Repository<Sensor>,
  ) {}

  async create(dto: CreateSensorDto): Promise<Sensor> {
    const sensor = this.sensorRepo.create(dto);
    return this.sensorRepo.save(sensor);
  }

  async findAll(filters?: {
    buildingId?: string;
    systemId?: string;
    equipmentId?: string;
    signalType?: SignalType;
    isActive?: boolean;
  }): Promise<Sensor[]> {
    const where: any = {};
    if (filters?.buildingId) where.buildingId = filters.buildingId;
    if (filters?.systemId) where.systemId = filters.systemId;
    if (filters?.equipmentId) where.equipmentId = filters.equipmentId;
    if (filters?.signalType) where.signalType = filters.signalType;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;

    return this.sensorRepo.find({
      where,
      relations: ['building', 'system', 'equipment'],
      order: { tag: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Sensor> {
    const sensor = await this.sensorRepo.findOne({
      where: { id },
      relations: ['building', 'system', 'equipment'],
    });
    if (!sensor) throw new NotFoundException(`Sensor not found: ${id}`);
    return sensor;
  }

  async findByTag(tag: string): Promise<Sensor | null> {
    return this.sensorRepo.findOne({
      where: { tag },
      relations: ['building', 'system', 'equipment'],
    });
  }

  async update(id: string, dto: UpdateSensorDto): Promise<Sensor> {
    const sensor = await this.findOne(id);
    Object.assign(sensor, dto);
    return this.sensorRepo.save(sensor);
  }

  async remove(id: string): Promise<void> {
    const result = await this.sensorRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Sensor not found: ${id}`);
    }
  }

  async findByBuilding(buildingId: string): Promise<Sensor[]> {
    return this.sensorRepo.find({
      where: { buildingId },
      order: { tag: 'ASC' },
    });
  }
}
