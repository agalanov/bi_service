import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SensorsService, CreateSensorDto, UpdateSensorDto } from './sensors.service';
import { SignalType } from '../../common/enums/bms.enum';

@ApiTags('sensors')
@Controller('sensors')
export class SensorsController {
  constructor(private readonly sensorsService: SensorsService) {}

  @Post()
  @ApiOperation({ summary: 'Создать датчик' })
  create(@Body() dto: CreateSensorDto) {
    return this.sensorsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все датчики' })
  findAll(
    @Query('buildingId') buildingId?: string,
    @Query('systemId') systemId?: string,
    @Query('equipmentId') equipmentId?: string,
    @Query('signalType') signalType?: SignalType,
  ) {
    return this.sensorsService.findAll({ buildingId, systemId, equipmentId, signalType });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить датчик по ID' })
  findOne(@Param('id') id: string) {
    return this.sensorsService.findOne(id);
  }

  @Get('tag/:tag')
  @ApiOperation({ summary: 'Получить датчик по тегу' })
  findByTag(@Param('tag') tag: string) {
    return this.sensorsService.findByTag(tag);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить датчик' })
  update(@Param('id') id: string, @Body() dto: UpdateSensorDto) {
    return this.sensorsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить датчик' })
  remove(@Param('id') id: string) {
    return this.sensorsService.remove(id);
  }
}
