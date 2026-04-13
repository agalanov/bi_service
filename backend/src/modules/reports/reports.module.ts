import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportTemplate } from './entities/report-template.entity';
import { Report } from './entities/report.entity';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { ReportsScheduler } from './reports.scheduler';

@Module({
  imports: [TypeOrmModule.forFeature([ReportTemplate, Report])],
  providers: [ReportsService, ReportsScheduler],
  controllers: [ReportsController],
  exports: [ReportsService],
})
export class ReportsModule {}
