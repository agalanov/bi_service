import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AlarmsService, CreateAlarmDto, AlarmFiltersDto } from './alarms.service';
import { AlarmClass, AlarmStatus } from '../../common/enums/bms.enum';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('alarms')
@Controller('alarms')
@UseGuards(AuthGuard('jwt'))
export class AlarmsController {
  constructor(private readonly alarmsService: AlarmsService) {}

  @Post()
  @ApiOperation({ summary: 'Создать тревогу' })
  create(@Body() dto: CreateAlarmDto) {
    return this.alarmsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все тревоги с фильтрами' })
  findAll(
    @Query('buildingId') buildingId?: string,
    @Query('systemId') systemId?: string,
    @Query('alarmClass') alarmClass?: AlarmClass,
    @Query('status') status?: AlarmStatus,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.alarmsService.findAll({ buildingId, systemId, alarmClass, status, from, to });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить тревогу по ID' })
  findOne(@Param('id') id: string) {
    return this.alarmsService.findOne(id);
  }

  @Patch(':id/ack')
  @ApiOperation({ summary: 'Квитировать тревогу' })
  acknowledge(@Param('id') id: string, @Request() req: any) {
    return this.alarmsService.acknowledge(id, req.user.id);
  }

  @Patch(':id/resolve')
  @ApiOperation({ summary: 'Разрешить тревогу' })
  resolve(@Param('id') id: string, @Request() req: any) {
    return this.alarmsService.resolve(id, req.user.id);
  }

  @Patch(':id/escalate')
  @ApiOperation({ summary: 'Эскалация тревоги' })
  escalate(@Param('id') id: string) {
    return this.alarmsService.escalate(id);
  }

  @Get('active/list')
  @ApiOperation({ summary: 'Активные тревоги' })
  getActive(@Query('buildingId') buildingId?: string) {
    return this.alarmsService.getActiveAlarms(buildingId);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Статистика тревог' })
  getStats(@Query('buildingId') buildingId?: string) {
    return this.alarmsService.getAlarmStats(buildingId);
  }

  @Get('sla/configs')
  @ApiOperation({ summary: 'SLA конфигурация' })
  getSlaConfigs() {
    return this.alarmsService.getAllSlaConfigs();
  }
}
