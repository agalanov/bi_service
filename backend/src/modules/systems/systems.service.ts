import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EngineeringSystem } from './entities/system.entity';
import { SystemThreshold } from './entities/system-threshold.entity';
import { SystemType, BuildingStatus } from '../../common/enums/bms.enum';

export interface CreateSystemDto {
  buildingId: string;
  systemType: SystemType;
  name: string;
  description?: string;
}

export interface UpdateSystemDto {
  name?: string;
  description?: string;
  status?: BuildingStatus;
}

export interface CreateThresholdDto {
  systemType: SystemType;
  parameter: string;
  warningMin?: number;
  warningMax?: number;
  criticalMin?: number;
  criticalMax?: number;
  description?: string;
}

@Injectable()
export class SystemsService {
  constructor(
    @InjectRepository(EngineeringSystem)
    private readonly systemRepo: Repository<EngineeringSystem>,
    @InjectRepository(SystemThreshold)
    private readonly thresholdRepo: Repository<SystemThreshold>,
  ) {}

  async create(dto: CreateSystemDto): Promise<EngineeringSystem> {
    const system = this.systemRepo.create(dto);
    return this.systemRepo.save(system);
  }

  async findAll(buildingId?: string): Promise<EngineeringSystem[]> {
    const where = buildingId ? { buildingId } : {};
    return this.systemRepo.find({ where, relations: ['building'], order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<EngineeringSystem> {
    const system = await this.systemRepo.findOne({
      where: { id },
      relations: ['building', 'equipment'],
    });
    if (!system) throw new NotFoundException(`System not found: ${id}`);
    return system;
  }

  async update(id: string, dto: UpdateSystemDto): Promise<EngineeringSystem> {
    const system = await this.findOne(id);
    Object.assign(system, dto);
    return this.systemRepo.save(system);
  }

  async remove(id: string): Promise<void> {
    const result = await this.systemRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`System not found: ${id}`);
    }
  }

  // Thresholds
  async createThreshold(dto: CreateThresholdDto): Promise<SystemThreshold> {
    const threshold = this.thresholdRepo.create(dto);
    return this.thresholdRepo.save(threshold);
  }

  async getThresholds(systemType?: SystemType): Promise<SystemThreshold[]> {
    const where = systemType ? { systemType } : {};
    return this.thresholdRepo.find({ where, order: { systemType: 'ASC', parameter: 'ASC' } });
  }

  async getThresholdByParameter(systemType: SystemType, parameter: string): Promise<SystemThreshold | null> {
    return this.thresholdRepo.findOne({ where: { systemType, parameter } });
  }

  // Check if value exceeds thresholds
  async checkThresholds(
    systemType: SystemType,
    parameter: string,
    value: number,
  ): Promise<{ level: 'normal' | 'warning' | 'critical'; threshold?: SystemThreshold } | null> {
    const threshold = await this.getThresholdByParameter(systemType, parameter);
    if (!threshold) return null;

    if (value <= threshold.criticalMin || value >= threshold.criticalMax) {
      return { level: 'critical', threshold };
    }

    if (value <= threshold.warningMin || value >= threshold.warningMax) {
      return { level: 'warning', threshold };
    }

    return { level: 'normal', threshold };
  }
}
