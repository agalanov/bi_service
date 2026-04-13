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
import { SystemsService, CreateSystemDto, UpdateSystemDto, CreateThresholdDto } from './systems.service';
import { SystemType, BuildingStatus } from '../../common/enums/bms.enum';

@ApiTags('systems')
@Controller('systems')
export class SystemsController {
  constructor(private readonly systemsService: SystemsService) {}

  @Post()
  @ApiOperation({ summary: 'Создать инженерную систему' })
  create(@Body() dto: CreateSystemDto) {
    return this.systemsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все инженерные системы' })
  findAll(@Query('buildingId') buildingId?: string) {
    return this.systemsService.findAll(buildingId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить систему по ID' })
  findOne(@Param('id') id: string) {
    return this.systemsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить систему' })
  update(@Param('id') id: string, @Body() dto: UpdateSystemDto) {
    return this.systemsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить систему' })
  remove(@Param('id') id: string) {
    return this.systemsService.remove(id);
  }

  // Thresholds
  @Post('thresholds')
  @ApiOperation({ summary: 'Создать порог для системы' })
  createThreshold(@Body() dto: CreateThresholdDto) {
    return this.systemsService.createThreshold(dto);
  }

  @Get('thresholds')
  @ApiOperation({ summary: 'Получить все пороги' })
  getThresholds(@Query('systemType') systemType?: SystemType) {
    return this.systemsService.getThresholds(systemType);
  }

  @Post('thresholds/check')
  @ApiOperation({ summary: 'Проверить значение по порогам' })
  checkThresholds(
    @Body() body: { systemType: SystemType; parameter: string; value: number },
  ) {
    return this.systemsService.checkThresholds(body.systemType, body.parameter, body.value);
  }
}
