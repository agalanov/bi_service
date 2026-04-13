import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AlarmClass, AlarmStatus } from '../../../common/enums/bms.enum';

@Entity('alarms')
export class Alarm {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'building_id', type: 'uuid', nullable: true })
  buildingId: string;

  @Column({ name: 'system_id', type: 'uuid', nullable: true })
  systemId: string;

  @Column({ name: 'equipment_id', type: 'uuid', nullable: true })
  equipmentId: string;

  @Column({ name: 'sensor_id', type: 'uuid', nullable: true })
  sensorId: string;

  @Column({ type: 'enum', enum: AlarmClass })
  alarmClass: AlarmClass;

  @Column({ type: 'enum', enum: AlarmStatus, default: AlarmStatus.ACTIVE })
  status: AlarmStatus;

  @Column({ length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'parameter_name', length: 200, nullable: true })
  parameterName: string;

  @Column('decimal', { name: 'threshold_value', precision: 15, scale: 6, nullable: true })
  thresholdValue: number;

  @Column('decimal', { name: 'actual_value', precision: 15, scale: 6, nullable: true })
  actualValue: number;

  @Column({ name: 'triggered_at', type: 'timestamptz', default: () => 'NOW()' })
  triggeredAt: Date;

  @Column({ name: 'acknowledged_at', type: 'timestamptz', nullable: true })
  acknowledgedAt: Date;

  @Column({ name: 'acknowledged_by', type: 'uuid', nullable: true })
  acknowledgedBy: string;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt: Date;

  @Column({ name: 'resolved_by', type: 'uuid', nullable: true })
  resolvedBy: string;

  @Column({ name: 'escalation_level', default: 0 })
  escalationLevel: number;

  @Column({ name: 'last_escalation_at', type: 'timestamptz', nullable: true })
  lastEscalationAt: Date;

  @Column({ name: 'ticket_id', type: 'uuid', nullable: true })
  ticketId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
