import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { EngineeringSystem } from '../../systems/entities/system.entity';
import { Sensor } from '../../sensors/entities/sensor.entity';
import { BuildingStatus, EquipmentType } from '../../../common/enums/bms.enum';

@Entity('equipment')
export class Equipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string; // Насос-1, Клапан-2 и т.д.

  @Column({ name: 'equipment_type', length: 100, nullable: true })
  equipmentType: EquipmentType | string;

  @Column({ length: 100, nullable: true })
  manufacturer: string;

  @Column({ length: 100, nullable: true })
  model: string;

  @Column({ name: 'serial_number', length: 100, nullable: true })
  serialNumber: string;

  @Column({ name: 'installation_date', type: 'date', nullable: true })
  installationDate: Date;

  @Column('decimal', { name: 'rated_hours', precision: 10, scale: 2, nullable: true })
  ratedHours: number;

  @Column('decimal', { name: 'actual_hours', precision: 10, scale: 2, default: 0 })
  actualHours: number;

  @Column({ type: 'enum', enum: BuildingStatus, default: BuildingStatus.NORMAL })
  status: BuildingStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => EngineeringSystem, (system) => system.equipment)
  @JoinColumn({ name: 'system_id' })
  system: EngineeringSystem;

  @Column({ name: 'system_id', type: 'uuid' })
  systemId: string;

  @OneToMany(() => Sensor, (sensor) => sensor.equipment)
  sensors: Sensor[];
}
