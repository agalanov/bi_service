import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('analytics')
@Controller('analytics')
@UseGuards(AuthGuard('jwt'))
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('kpi')
  @ApiOperation({ summary: 'Получить KPI' })
  getKpi(
    @Query('buildingId') buildingId?: string,
    @Query('period') period: string = '-30d',
  ) {
    return this.analyticsService.getKpi(buildingId, period);
  }

  @Get('ranking')
  @ApiOperation({ summary: 'Рейтинг аварийности домов' })
  getRanking(@Query('limit') limit: number = 10) {
    return this.analyticsService.getBuildingRanking(limit);
  }

  @Get('downtime')
  @ApiOperation({ summary: 'Анализ простоев' })
  getDowntime(
    @Query('buildingId') buildingId?: string,
    @Query('period') period: string = '-30d',
  ) {
    return this.analyticsService.getDowntimeAnalysis(buildingId, period);
  }

  @Get('energy')
  @ApiOperation({ summary: 'Энергоаналитика' })
  getEnergy(
    @Query('buildingId') buildingId?: string,
    @Query('period') period: string = '-30d',
  ) {
    return this.analyticsService.getEnergyAnalytics(buildingId, period);
  }

  @Get('compare')
  @ApiOperation({ summary: 'Сравнение домов' })
  compare(
    @Query('buildings') buildingIds: string,
    @Query('metric') metric: string,
    @Query('period') period: string = '-7d',
  ) {
    return this.analyticsService.compareBuildings(buildingIds.split(','), metric, period);
  }
}
