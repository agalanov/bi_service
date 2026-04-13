import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Equipment } from './equipment.entity';

@Entity('equipment_switches')
export class EquipmentSwitch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'switch_type', length: 50, nullable: true })
  switchType: string; // manual, automatic, schedule

  @Column({ name: 'from_state', length: 100, nullable: true })
  fromState: string;

  @Column({ name: 'to_state', length: 100, nullable: true })
  toState: string;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Equipment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column({ name: 'equipment_id', type: 'uuid' })
  equipmentId: string;

  @Column({ name: 'performed_by', type: 'uuid', nullable: true })
  performedBy: string;
}
