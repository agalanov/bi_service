import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Equipment } from '../../equipment/entities/equipment.entity';
import { EngineeringSystem } from '../../systems/entities/system.entity';
import { Building } from '../../buildings/entities/building.entity';
import { SignalType } from '../../../common/enums/bms.enum';

@Entity('sensors')
export class Sensor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255, unique: true })
  tag: string; // AST.Panorama.ITP1.Otop.Obr.T.AI

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'enum', enum: SignalType })
  signalType: SignalType;

  @Column({ length: 20, nullable: true })
  unit: string; // °C, bar, m³/h и т.д.

  @Column('decimal', { name: 'min_value', precision: 10, scale: 3, nullable: true })
  minValue: number;

  @Column('decimal', { name: 'max_value', precision: 10, scale: 3, nullable: true })
  maxValue: number;

  @Column('decimal', { name: 'warning_threshold', precision: 10, scale: 3, nullable: true })
  warningThreshold: number;

  @Column('decimal', { name: 'critical_threshold', precision: 10, scale: 3, nullable: true })
  criticalThreshold: number;

  @Column({ name: 'debounce_ms', default: 500 })
  debounceMs: number;

  @Column({ name: 'smoothing_window_sec', default: 30 })
  smoothingWindowSec: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Equipment, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column({ name: 'equipment_id', type: 'uuid', nullable: true })
  equipmentId: string;

  @ManyToOne(() => EngineeringSystem, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'system_id' })
  system: EngineeringSystem;

  @Column({ name: 'system_id', type: 'uuid', nullable: true })
  systemId: string;

  @ManyToOne(() => Building, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'building_id' })
  building: Building;

  @Column({ name: 'building_id', type: 'uuid', nullable: true })
  buildingId: string;
}
