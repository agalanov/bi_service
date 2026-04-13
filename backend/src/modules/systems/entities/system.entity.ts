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
import { Building } from '../../buildings/entities/building.entity';
import { Equipment } from '../../equipment/entities/equipment.entity';
import { SystemType, BuildingStatus } from '../../../common/enums/bms.enum';

@Entity('engineering_systems')
export class EngineeringSystem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: SystemType })
  systemType: SystemType;

  @Column({ length: 200 })
  name: string; // ИТП-1, ГВС-2 и т.д.

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: BuildingStatus, default: BuildingStatus.NORMAL })
  status: BuildingStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Building, (building) => building.systems)
  @JoinColumn({ name: 'building_id' })
  building: Building;

  @Column({ name: 'building_id', type: 'uuid' })
  buildingId: string;

  @OneToMany(() => Equipment, (equipment) => equipment.system)
  equipment: Equipment[];
}
