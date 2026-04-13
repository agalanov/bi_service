import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TelemetryService, TelemetryWriteDto, TelemetryQueryDto } from './telemetry.service';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('telemetry')
@Controller('telemetry')
@UseGuards(AuthGuard('jwt'))
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post()
  @ApiOperation({ summary: 'Записать телеметрию' })
  write(@Body() dto: TelemetryWriteDto) {
    return this.telemetryService.writeTelemetry(dto);
  }

  @Post('query')
  @ApiOperation({ summary: 'Запросить телеметрию за период' })
  query(@Body() dto: TelemetryQueryDto) {
    return this.telemetryService.queryTelemetry(dto);
  }

  @Get('latest')
  @ApiOperation({ summary: 'Последнее значение датчика' })
  latest(@Query('sensorTag') sensorTag: string) {
    return this.telemetryService.getLatestValue(sensorTag);
  }

  @Get('current')
  @ApiOperation({ summary: 'Текущие значения по дому' })
  currentByBuilding(@Query('buildingId') buildingId: string) {
    return this.telemetryService.getCurrentValuesByBuilding(buildingId);
  }
}
