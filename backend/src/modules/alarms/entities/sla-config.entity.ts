import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { AlarmClass, UserRole } from '../../../common/enums/bms.enum';
import { SystemType } from '../../../common/enums/bms.enum';

@Entity('sla_config')
export class SlaConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: AlarmClass })
  alarmClass: AlarmClass;

  @Column({ type: 'enum', enum: SystemType, nullable: true })
  systemType: SystemType | null;

  @Column({ name: 'response_minutes' })
  responseMinutes: number;

  @Column({ name: 'escalation_minutes', nullable: true })
  escalationMinutes: number;

  @Column({ name: 'escalation_role', type: 'enum', enum: UserRole, nullable: true })
  escalationRole: UserRole | null;

  @Column({ name: 'notification_channels', type: 'jsonb', nullable: true })
  notificationChannels: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
