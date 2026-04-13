import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { SystemType } from '../../../common/enums/bms.enum';

@Entity('system_thresholds')
export class SystemThreshold {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: SystemType })
  systemType: SystemType;

  @Column({ length: 100 })
  parameter: string;

  @Column('decimal', { name: 'warning_min', precision: 10, scale: 3, nullable: true })
  warningMin: number;

  @Column('decimal', { name: 'warning_max', precision: 10, scale: 3, nullable: true })
  warningMax: number;

  @Column('decimal', { name: 'critical_min', precision: 10, scale: 3, nullable: true })
  criticalMin: number;

  @Column('decimal', { name: 'critical_max', precision: 10, scale: 3, nullable: true })
  criticalMax: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
