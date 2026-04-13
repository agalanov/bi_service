import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Sensor } from '../../sensors/entities/sensor.entity';
import { DataQuality } from '../../../common/enums/bms.enum';

@Entity('sensor_current_values')
export class SensorCurrentValue {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('decimal', { precision: 15, scale: 6, nullable: true })
  value: number;

  @Column({ name: 'boolean_value', nullable: true })
  booleanValue: boolean;

  @Column({ name: 'string_value', length: 500, nullable: true })
  stringValue: string;

  @Column({ type: 'enum', enum: DataQuality, default: DataQuality.GOOD })
  quality: DataQuality;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  timestamp: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Sensor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sensor_id' })
  sensor: Sensor;

  @Column({ name: 'sensor_id', type: 'uuid', unique: true })
  sensorId: string;
}
