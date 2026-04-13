import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Complex } from './complex.entity';
import { Building } from './building.entity';

@Entity('cities')
export class City {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 10, unique: true })
  code: string; // AST, ALM и т.д.

  @Column({ length: 50, default: 'Asia/Almaty' })
  timezone: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => Complex, (complex) => complex.city)
  complexes: Complex[];

  @OneToMany(() => Building, (building) => building.city)
  buildings: Building[];
}
