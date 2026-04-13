import { Controller, Get, Post, Body, Param, Patch, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TicketsService, CreateTicketDto, UpdateTicketDto } from './tickets.service';
import { TicketType, TicketPriority, TicketStatus } from '../../common/enums/bms.enum';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('tickets')
@Controller('tickets')
@UseGuards(AuthGuard('jwt'))
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: 'Создать заявку' })
  create(@Body() dto: CreateTicketDto) {
    return this.ticketsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все заявки' })
  findAll(
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
    @Query('buildingId') buildingId?: string,
    @Query('assignedTo') assignedTo?: string,
    @Query('type') type?: TicketType,
  ) {
    return this.ticketsService.findAll({ status, priority, buildingId, assignedTo, type });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить заявку по ID' })
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить заявку' })
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.ticketsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить заявку' })
  remove(@Param('id') id: string) {
    return this.ticketsService.remove(id);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Статистика заявок' })
  getStats(@Query('buildingId') buildingId?: string) {
    return this.ticketsService.getTicketStats(buildingId);
  }
}
