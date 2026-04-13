import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alarm } from './entities/alarm.entity';
import { SlaConfig } from './entities/sla-config.entity';
import { AlarmClass, AlarmStatus, UserRole } from '../../common/enums/bms.enum';

export interface CreateAlarmDto {
  buildingId: string;
  systemId?: string;
  equipmentId?: string;
  sensorId?: string;
  alarmClass: AlarmClass;
  title: string;
  description?: string;
  parameterName?: string;
  thresholdValue?: number;
  actualValue?: number;
  ticketId?: string;
}

export interface AlarmFiltersDto {
  buildingId?: string;
  systemId?: string;
  alarmClass?: AlarmClass;
  status?: AlarmStatus;
  from?: string;
  to?: string;
}

@Injectable()
export class AlarmsService {
  constructor(
    @InjectRepository(Alarm)
    private readonly alarmRepo: Repository<Alarm>,
    @InjectRepository(SlaConfig)
    private readonly slaRepo: Repository<SlaConfig>,
  ) {}

  async create(dto: CreateAlarmDto): Promise<Alarm> {
    const alarm = this.alarmRepo.create(dto);
    return this.alarmRepo.save(alarm);
  }

  async findAll(filters?: AlarmFiltersDto): Promise<Alarm[]> {
    const qb = this.alarmRepo.createQueryBuilder('a');

    if (filters?.buildingId) qb.andWhere('a.buildingId = :buildingId', { buildingId: filters.buildingId });
    if (filters?.systemId) qb.andWhere('a.systemId = :systemId', { systemId: filters.systemId });
    if (filters?.alarmClass) qb.andWhere('a.alarmClass = :alarmClass', { alarmClass: filters.alarmClass });
    if (filters?.status) qb.andWhere('a.status = :status', { status: filters.status });
    if (filters?.from) qb.andWhere('a.triggeredAt >= :from', { from: filters.from });
    if (filters?.to) qb.andWhere('a.triggeredAt <= :to', { to: filters.to });

    qb.orderBy('a.triggeredAt', 'DESC');
    return qb.take(1000).getMany();
  }

  async findOne(id: string): Promise<Alarm> {
    const alarm = await this.alarmRepo.findOne({ where: { id } });
    if (!alarm) throw new NotFoundException(`Alarm not found: ${id}`);
    return alarm;
  }

  async acknowledge(id: string, userId: string): Promise<Alarm> {
    const alarm = await this.findOne(id);
    alarm.status = AlarmStatus.ACKNOWLEDGED;
    alarm.acknowledgedAt = new Date();
    alarm.acknowledgedBy = userId;
    return this.alarmRepo.save(alarm);
  }

  async resolve(id: string, userId: string): Promise<Alarm> {
    const alarm = await this.findOne(id);
    alarm.status = AlarmStatus.RESOLVED;
    alarm.resolvedAt = new Date();
    alarm.resolvedBy = userId;
    return this.alarmRepo.save(alarm);
  }

  async escalate(id: string): Promise<Alarm> {
    const alarm = await this.findOne(id);
    alarm.escalationLevel += 1;
    alarm.lastEscalationAt = new Date();
    alarm.status = AlarmStatus.ESCALATED;
    return this.alarmRepo.save(alarm);
  }

  async getActiveAlarms(buildingId?: string): Promise<Alarm[]> {
    const where: any = { status: AlarmStatus.ACTIVE };
    if (buildingId) where.buildingId = buildingId;
    return this.alarmRepo.find({ where, order: { triggeredAt: 'DESC' } });
  }

  // SLA
  async getSlaConfig(alarmClass: AlarmClass, systemType?: string): Promise<SlaConfig | null> {
    return this.slaRepo.findOne({
      where: { alarmClass, systemType: systemType as any },
    });
  }

  async getAllSlaConfigs(): Promise<SlaConfig[]> {
    return this.slaRepo.find({ order: { alarmClass: 'ASC' } });
  }

  // Statistics
  async getAlarmStats(buildingId?: string): Promise<{
    total: number;
    active: number;
    acknowledged: number;
    resolved: number;
    byClass: Record<AlarmClass, number>;
  }> {
    const qb = this.alarmRepo.createQueryBuilder('a');
    if (buildingId) qb.andWhere('a.buildingId = :buildingId', { buildingId });

    const alarms = await qb.getMany();

    const byClass = {} as Record<AlarmClass, number>;
    let active = 0, acknowledged = 0, resolved = 0;

    alarms.forEach((a) => {
      byClass[a.alarmClass] = (byClass[a.alarmClass] || 0) + 1;
      if (a.status === AlarmStatus.ACTIVE) active++;
      if (a.status === AlarmStatus.ACKNOWLEDGED) acknowledged++;
      if (a.status === AlarmStatus.RESOLVED) resolved++;
    });

    return { total: alarms.length, active, acknowledged, resolved, byClass };
  }
}
