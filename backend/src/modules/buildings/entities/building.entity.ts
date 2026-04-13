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
import { City } from './city.entity';
import { Complex } from './complex.entity';
import { EngineeringSystem } from '../../systems/entities/system.entity';
import { BuildingStatus } from '../../../common/enums/bms.enum';

@Entity('buildings')
export class Building {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 500, nullable: true })
  address: string;

  @Column('decimal', { precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  totalArea: number; // м²

  @Column({ nullable: true })
  floors: number;

  @Column({ nullable: true })
  apartments: number;

  @Column({ name: 'residents_count', nullable: true })
  residentsCount: number;

  @Column({ type: 'enum', enum: BuildingStatus, default: BuildingStatus.NORMAL })
  status: BuildingStatus;

  @Column({ name: 'commissioning_date', type: 'date', nullable: true })
  commissioningDate: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Complex, (complex) => complex.buildings)
  @JoinColumn({ name: 'complex_id' })
  complex: Complex;

  @Column({ name: 'complex_id', type: 'uuid', nullable: true })
  complexId: string;

  @ManyToOne(() => City, (city) => city.buildings)
  @JoinColumn({ name: 'city_id' })
  city: City;

  @Column({ name: 'city_id', type: 'uuid', nullable: true })
  cityId: string;

  @OneToMany(() => EngineeringSystem, (system) => system.building)
  systems: EngineeringSystem[];
}
