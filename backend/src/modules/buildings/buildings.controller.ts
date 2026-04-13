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
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BuildingsService, CreateBuildingDto, UpdateBuildingDto, CreateCityDto, CreateComplexDto } from './buildings.service';
import { BuildingStatus } from '../../common/enums/bms.enum';

@ApiTags('buildings')
@Controller('buildings')
export class BuildingsController {
  constructor(private readonly buildingsService: BuildingsService) {}

  // Cities
  @Post('cities')
  @ApiOperation({ summary: 'Создать город' })
  createCity(@Body() dto: CreateCityDto) {
    return this.buildingsService.createCity(dto);
  }

  @Get('cities')
  @ApiOperation({ summary: 'Получить все города' })
  getCities() {
    return this.buildingsService.getCities();
  }

  // Complexes
  @Post('complexes')
  @ApiOperation({ summary: 'Создать жилой комплекс' })
  createComplex(@Body() dto: CreateComplexDto) {
    return this.buildingsService.createComplex(dto);
  }

  @Get('complexes')
  @ApiOperation({ summary: 'Получить жилые комплексы' })
  getComplexes(@Query('cityId') cityId?: string) {
    return this.buildingsService.getComplexes(cityId);
  }

  // Buildings
  @Post()
  @ApiOperation({ summary: 'Создать дом' })
  @ApiResponse({ status: 201, description: 'Дом создан' })
  createBuilding(@Body() dto: CreateBuildingDto) {
    return this.buildingsService.createBuilding(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все дома с фильтрами' })
  getBuildings(
    @Query('cityId') cityId?: string,
    @Query('complexId') complexId?: string,
    @Query('status') status?: BuildingStatus,
  ) {
    return this.buildingsService.getBuildings({ cityId, complexId, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить дом по ID' })
  getBuilding(@Param('id') id: string) {
    return this.buildingsService.getBuilding(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить дом' })
  updateBuilding(@Param('id') id: string, @Body() dto: UpdateBuildingDto) {
    return this.buildingsService.updateBuilding(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить дом' })
  deleteBuilding(@Param('id') id: string) {
    return this.buildingsService.deleteBuilding(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Обновить статус дома' })
  updateStatus(@Param('id') id: string, @Body('status') status: BuildingStatus) {
    return this.buildingsService.updateBuildingStatus(id, status);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Получить статистику по домам' })
  getStats() {
    return this.buildingsService.getBuildingStats();
  }
}
