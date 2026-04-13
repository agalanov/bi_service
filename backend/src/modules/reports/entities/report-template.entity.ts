import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('report_templates')
export class ReportTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 50 })
  type: string; // daily, weekly, monthly, on_demand

  @Column({ length: 50, nullable: true })
  schedule: string; // cron

  @Column({ name: 'recipients', type: 'jsonb', nullable: true })
  recipients: string[];

  @Column({ name: 'template_data', type: 'jsonb', nullable: true })
  templateData: Record<string, any>;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'template_id', type: 'uuid', nullable: true })
  templateId: string;

  @Column({ length: 50 })
  type: string;

  @Column({ name: 'period_start', type: 'timestamptz', nullable: true })
  periodStart: Date;

  @Column({ name: 'period_end', type: 'timestamptz', nullable: true })
  periodEnd: Date;

  @Column({ name: 'generated_at', type: 'timestamptz', default: () => 'NOW()' })
  generatedAt: Date;

  @Column({ name: 'generated_by', type: 'uuid', nullable: true })
  generatedBy: string;

  @Column({ name: 'file_path', length: 500, nullable: true })
  filePath: string;

  @Column({ type: 'jsonb', nullable: true })
  data: Record<string, any>;

  @Column({ default: 'pending' })
  status: string; // pending, generated, failed, sent
}
