import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReportsService } from './reports.service';

/**
 * Планировщик автоматических отчётов
 * - Суточный: ежедневно 07:00
 * - Недельный: понедельник 08:00
 * - Месячный: 1-е число
 */
@Injectable()
export class ReportsScheduler {
  private readonly logger = new Logger(ReportsScheduler.name);

  constructor(private readonly reportsService: ReportsService) {}

  @Cron('0 7 * * *', { name: 'daily-report' })
  async dailyReport() {
    this.logger.log('Generating daily report');
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    await this.reportsService.generateReport('daily', yesterday, now);
  }

  @Cron('0 8 * * 1', { name: 'weekly-report' })
  async weeklyReport() {
    this.logger.log('Generating weekly KPI report');
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);

    await this.reportsService.generateReport('weekly', weekAgo, now);
  }

  @Cron('0 0 1 * *', { name: 'monthly-report' })
  async monthlyReport() {
    this.logger.log('Generating monthly analytics report');
    const now = new Date();
    const monthAgo = new Date(now);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    await this.reportsService.generateReport('monthly', monthAgo, now);
  }
}
