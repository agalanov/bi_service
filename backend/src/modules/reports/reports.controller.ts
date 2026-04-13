import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('reports')
@Controller('reports')
@UseGuards(AuthGuard('jwt'))
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Сгенерировать отчёт' })
  generate(
    @Body() body: { type: string; periodStart: string; periodEnd: string },
    @Request() req: any,
  ) {
    return this.reportsService.generateReport(
      body.type,
      new Date(body.periodStart),
      new Date(body.periodEnd),
      req.user.id,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Получить отчёты' })
  getReports(@Query('type') type?: string, @Query('limit') limit: number = 50) {
    return this.reportsService.getReports(type, limit);
  }

  @Get('templates')
  @ApiOperation({ summary: 'Шаблоны отчётов' })
  getTemplates() {
    return this.reportsService.getTemplates();
  }
}
