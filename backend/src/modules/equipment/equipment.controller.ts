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
import { EquipmentService, CreateEquipmentDto, UpdateEquipmentDto, MaintenanceRecordDto, EquipmentSwitchDto } from './equipment.service';

@ApiTags('equipment')
@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Post()
  @ApiOperation({ summary: 'Создать оборудование' })
  create(@Body() dto: CreateEquipmentDto) {
    return this.equipmentService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить всё оборудование' })
  findAll(@Query('systemId') systemId?: string) {
    return this.equipmentService.findAll(systemId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить оборудование по ID' })
  findOne(@Param('id') id: string) {
    return this.equipmentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить оборудование' })
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto) {
    return this.equipmentService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить оборудование' })
  remove(@Param('id') id: string) {
    return this.equipmentService.remove(id);
  }

  @Patch(':id/hours')
  @ApiOperation({ summary: 'Обновить наработку' })
  updateHours(@Param('id') id: string, @Body('hours') hours: number) {
    return this.equipmentService.updateHours(id, hours);
  }

  // Maintenance history
  @Post('maintenance')
  @ApiOperation({ summary: 'Добавить запись обслуживания' })
  addMaintenance(@Body() dto: MaintenanceRecordDto) {
    return this.equipmentService.addMaintenanceRecord(dto);
  }

  @Get(':id/maintenance')
  @ApiOperation({ summary: 'История обслуживания' })
  getMaintenance(@Param('id') id: string) {
    return this.equipmentService.getMaintenanceHistory(id);
  }

  // Switches
  @Post('switches')
  @ApiOperation({ summary: 'Добавить запись переключения' })
  addSwitch(@Body() dto: EquipmentSwitchDto) {
    return this.equipmentService.addSwitchRecord(dto);
  }

  @Get(':id/switches')
  @ApiOperation({ summary: 'История переключений' })
  getSwitches(@Param('id') id: string) {
    return this.equipmentService.getSwitchHistory(id);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Статистика оборудования' })
  getStats(@Query('systemId') systemId?: string) {
    return this.equipmentService.getEquipmentStats(systemId);
  }
}
