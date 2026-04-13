import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Equipment } from './equipment.entity';

@Entity('maintenance_history')
export class MaintenanceHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'action_type', length: 100, nullable: true })
  actionType: string; // repair, replacement, ppr, inspection

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'duration_minutes', nullable: true })
  durationMinutes: number;

  @Column({ name: 'downtime_minutes', default: 0 })
  downtimeMinutes: number;

  @Column({ name: 'parts_used', type: 'jsonb', nullable: true })
  partsUsed: Record<string, any>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Equipment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column({ name: 'equipment_id', type: 'uuid' })
  equipmentId: string;

  @Column({ name: 'ticket_id', type: 'uuid', nullable: true })
  ticketId: string;

  @Column({ name: 'performed_by', type: 'uuid', nullable: true })
  performedBy: string;
}
