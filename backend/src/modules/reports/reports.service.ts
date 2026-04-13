import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportTemplate } from './entities/report-template.entity';
import { Report } from './entities/report.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(ReportTemplate)
    private readonly templateRepo: Repository<ReportTemplate>,
    @InjectRepository(Report)
    private readonly reportRepo: Repository<Report>,
  ) {}

  async generateReport(type: string, periodStart: Date, periodEnd: Date, userId?: string): Promise<Report> {
    const report = this.reportRepo.create({
      type,
      periodStart,
      periodEnd,
      generatedBy: userId,
      status: 'pending',
      data: this.generateMockData(type),
    });

    report.status = 'generated';
    return this.reportRepo.save(report);
  }

  async getReports(type?: string, limit: number = 50): Promise<Report[]> {
    const where = type ? { type } : {};
    return this.reportRepo.find({ where, order: { generatedAt: 'DESC' }, take: limit });
  }

  async getTemplates(): Promise<ReportTemplate[]> {
    return this.templateRepo.find({ where: { isActive: true } });
  }

  private generateMockData(type: string): Record<string, any> {
    switch (type) {
      case 'daily':
        return {
          alarms: Math.floor(Math.random() * 20),
          avgResponseTime: 12,
          systems: { itp: 'ok', gvs: 'ok', hvs: 'warning', dg: 'ok' },
        };
      case 'weekly':
        return {
          uptime: 98.5,
          mttr: 18,
          top5Problems: ['Насос ИТП-1', 'Давление ХВС', 'Температура ГВС', 'ДГУ тест', 'К1 уровень'],
          energyTrend: 'down',
        };
      case 'monthly':
        return {
          energyPerM2: 15.5,
          heatPerM2: 0.08,
          waterPerResident: 3.2,
          totalPPR: 45,
          pprCompleted: 42,
          topBuildings: ['Дом 1', 'Дом 5', 'Дом 12'],
        };
      default:
        return { message: 'On-demand report' };
    }
  }
}
