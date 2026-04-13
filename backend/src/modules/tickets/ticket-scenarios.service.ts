import { Injectable, Logger } from '@nestjs/common';
import { TicketsService, CreateTicketDto } from './tickets.service';
import { TicketType, TicketPriority, UserRole, AlarmClass } from '../../common/enums/bms.enum';
import { RedisService } from '../../shared/services/redis.service';

/**
 * Сервис для автоматического создания заявок по CRM-сценариям
 * Раздел 7.1 ТЗ — 14 базовых триггеров
 */
@Injectable()
export class TicketScenariosService {
  private readonly logger = new Logger(TicketScenariosService.name);

  constructor(
    private readonly ticketsService: TicketsService,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Обработка события и создание заявки по сценарию
   */
  async processScenario(event: {
    eventType: string;
    buildingId: string;
    systemType: string;
    equipmentId?: string;
    sensorTag?: string;
    value?: any;
    duration?: number; // в минутах
  }): Promise<void> {
    // Проверка на дублирование — если уже есть активная заявка
    const existing = await this.ticketsService.findActiveTicket(event.buildingId);
    if (existing) {
      this.logger.debug(`Active ticket already exists for building ${event.buildingId}`);
      return;
    }

    const scenario = this.getScenario(event);
    if (!scenario) {
      return; // Нет подходящего сценария
    }

    const dto: CreateTicketDto = {
      ticketType: scenario.ticketType,
      priority: scenario.priority,
      title: scenario.title,
      description: scenario.description,
      buildingId: event.buildingId,
      equipmentId: event.equipmentId,
      assignedRole: scenario.assignedRole,
    };

    const ticket = await this.ticketsService.create(dto);

    // Записываем в Redis для связи с тревогой
    if (event.sensorTag) {
      await this.redisService.set(`alarm_ticket:${event.buildingId}:${event.sensorTag}`, ticket.id, 86400);
    }

    this.logger.log(`Ticket created: ${ticket.ticketNumber} — ${ticket.title}`);
  }

  /**
   * Получение сценария по событию
   * Таблица 7.1 ТЗ
   */
  private getScenario(event: any): {
    ticketType: TicketType;
    priority: TicketPriority;
    title: string;
    description: string;
    assignedRole: UserRole;
  } | null {
    switch (event.eventType) {
      // Авария насоса ИТП (DI)
      case 'pump_alarm_itp':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.CRITICAL,
          title: 'Авария насоса ИТП',
          description: `Авария насоса ИТП на объекте ${event.buildingId}`,
          assignedRole: UserRole.ENGINEER,
        };

      // Давление ниже уставки ИТП/ХВС
      case 'pressure_low':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.CRITICAL,
          title: 'Низкое давление',
          description: `Давление ниже уставки в системе ${event.systemType}`,
          assignedRole: UserRole.ENGINEER,
        };

      // Сигнал ПОЖАР / пуск АПТ
      case 'fire_alarm':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.CRITICAL,
          title: 'ПОЖАР / Пуск АПТ',
          description: `Сигнал ПОЖАР на объекте ${event.buildingId}`,
          assignedRole: UserRole.GI,
        };

      // Подпор К1/К2 (высокий уровень)
      case 'k1k2_high':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.HIGH,
          title: 'Подпор канализации',
          description: `Высокий уровень в К1/К2`,
          assignedRole: UserRole.PARTNER,
        };

      // Подпор К1/К2 (долгое превышение)
      case 'k1k2_critical':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.CRITICAL,
          title: 'Критический подпор канализации',
          description: `Долгое превышение уровня в К1/К2`,
          assignedRole: UserRole.ENGINEER,
        };

      // Насос подпитки > 15 мин
      case 'makeup_pump_long':
        return {
          ticketType: TicketType.PLANNED,
          priority: TicketPriority.MEDIUM,
          title: 'Долгая работа подпитки',
          description: `Насос подпитки работает > 15 мин`,
          assignedRole: UserRole.ENGINEER,
        };

      // T ГВС ниже уставки > 30 мин
      case 'gvs_temp_low':
        return {
          ticketType: TicketType.PLANNED,
          priority: TicketPriority.MEDIUM,
          title: 'Низкая температура ГВС',
          description: `Температура ГВС ниже уставки > 30 мин`,
          assignedRole: UserRole.ENGINEER,
        };

      // Нет связи с объектом > 1 ч
      case 'no_connection':
        return {
          ticketType: TicketType.MAINTENANCE,
          priority: TicketPriority.MEDIUM,
          title: 'Нет связи с объектом',
          description: `Отсутствие связи > 1 часа`,
          assignedRole: UserRole.OPERATOR,
        };

      // Заряд батареи датчика < 20%
      case 'battery_low':
        return {
          ticketType: TicketType.MAINTENANCE,
          priority: TicketPriority.LOW,
          title: 'Низкий заряд батареи датчика',
          description: `Заряд батареи < 20%`,
          assignedRole: UserRole.OPERATOR,
        };

      // Вскрытие корпуса датчика
      case 'tamper':
        return {
          ticketType: TicketType.PLANNED,
          priority: TicketPriority.MEDIUM,
          title: 'Вскрытие корпуса датчика',
          description: `Обнаружено вскрытие корпуса`,
          assignedRole: UserRole.OPERATOR,
        };

      // Авария ДГУ / нет топлива
      case 'dg_alarm':
        return {
          ticketType: TicketType.EMERGENCY,
          priority: TicketPriority.HIGH,
          title: 'Авария ДГУ',
          description: `Авария дизель-генератора`,
          assignedRole: UserRole.ENERGY_MANAGER,
        };

      // Нет связи со счётчиком > 4 ч
      case 'meter_no_connection':
        return {
          ticketType: TicketType.MAINTENANCE,
          priority: TicketPriority.LOW,
          title: 'Нет связи со счётчиком',
          description: `Отсутствие связи со счётчиком > 4 часов`,
          assignedRole: UserRole.OPERATOR,
        };

      // Предиктивный: деградация насоса
      case 'predictive_degradation':
        return {
          ticketType: TicketType.PPR,
          priority: TicketPriority.MEDIUM,
          title: 'Предиктивное обслуживание',
          description: `Обнаружена деградация оборудования`,
          assignedRole: UserRole.CHIEF_ENGINEER,
        };

      // Выработка ресурса (наработка)
      case 'resource_exhausted':
        return {
          ticketType: TicketType.PPR,
          priority: TicketPriority.MEDIUM,
          title: 'Выработка ресурса оборудования',
          description: `Наработка превысила номинал`,
          assignedRole: UserRole.CHIEF_ENGINEER,
        };

      default:
        return null;
    }
  }
}
