import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipment } from './entities/equipment.entity';
import { MaintenanceHistory } from './entities/maintenance-history.entity';
import { EquipmentSwitch } from './entities/equipment-switch.entity';
import { BuildingStatus } from '../../common/enums/bms.enum';

export interface CreateEquipmentDto {
  systemId: string;
  name: string;
  equipmentType?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  installationDate?: Date;
  ratedHours?: number;
}

export interface UpdateEquipmentDto {
  name?: string;
  status?: BuildingStatus;
  actualHours?: number;
}

export interface MaintenanceRecordDto {
  equipmentId: string;
  actionType: string;
  description?: string;
  durationMinutes?: number;
  downtimeMinutes?: number;
  partsUsed?: Record<string, any>;
  performedBy?: string;
  ticketId?: string;
}

export interface EquipmentSwitchDto {
  equipmentId: string;
  switchType?: string;
  fromState?: string;
  toState?: string;
  reason?: string;
  performedBy?: string;
}

@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(Equipment)
    private readonly equipmentRepo: Repository<Equipment>,
    @InjectRepository(MaintenanceHistory)
    private readonly maintenanceRepo: Repository<MaintenanceHistory>,
    @InjectRepository(EquipmentSwitch)
    private readonly switchRepo: Repository<EquipmentSwitch>,
  ) {}

  async create(dto: CreateEquipmentDto): Promise<Equipment> {
    const equipment = this.equipmentRepo.create(dto);
    return this.equipmentRepo.save(equipment);
  }

  async findAll(systemId?: string): Promise<Equipment[]> {
    const where = systemId ? { systemId } : {};
    return this.equipmentRepo.find({ where, relations: ['system'], order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepo.findOne({
      where: { id },
      relations: ['system', 'sensors'],
    });
    if (!equipment) throw new NotFoundException(`Equipment not found: ${id}`);
    return equipment;
  }

  async update(id: string, dto: UpdateEquipmentDto): Promise<Equipment> {
    const equipment = await this.findOne(id);
    Object.assign(equipment, dto);
    return this.equipmentRepo.save(equipment);
  }

  async remove(id: string): Promise<void> {
    const result = await this.equipmentRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Equipment not found: ${id}`);
    }
  }

  // Update actual hours (наработка)
  async updateHours(id: string, hours: number): Promise<Equipment> {
    const equipment = await this.findOne(id);
    equipment.actualHours = (equipment.actualHours || 0) + hours;
    return this.equipmentRepo.save(equipment);
  }

  // Maintenance history
  async addMaintenanceRecord(dto: MaintenanceRecordDto): Promise<MaintenanceHistory> {
    const record = this.maintenanceRepo.create(dto);
    return this.maintenanceRepo.save(record);
  }

  async getMaintenanceHistory(equipmentId: string): Promise<MaintenanceHistory[]> {
    return this.maintenanceRepo.find({
      where: { equipmentId },
      order: { createdAt: 'DESC' },
    });
  }

  // Equipment switches
  async addSwitchRecord(dto: EquipmentSwitchDto): Promise<EquipmentSwitch> {
    const switchRecord = this.switchRepo.create(dto);
    return this.switchRepo.save(switchRecord);
  }

  async getSwitchHistory(equipmentId: string): Promise<EquipmentSwitch[]> {
    return this.switchRepo.find({
      where: { equipmentId },
      order: { createdAt: 'DESC' },
    });
  }

  // Statistics
  async getEquipmentStats(systemId?: string): Promise<{
    total: number;
    byStatus: Record<BuildingStatus, number>;
    byType: Record<string, number>;
  }> {
    const where = systemId ? { systemId } : {};
    const equipment = await this.equipmentRepo.find({ where });

    const byStatus = {} as Record<BuildingStatus, number>;
    const byType = {} as Record<string, number>;

    equipment.forEach((eq) => {
      byStatus[eq.status] = (byStatus[eq.status] || 0) + 1;
      if (eq.equipmentType) {
        byType[eq.equipmentType] = (byType[eq.equipmentType] || 0) + 1;
      }
    });

    return { total: equipment.length, byStatus, byType };
  }
}
