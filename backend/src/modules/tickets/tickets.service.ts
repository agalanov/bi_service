import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { TicketType, TicketPriority, TicketStatus, UserRole } from '../../common/enums/bms.enum';

export interface CreateTicketDto {
  ticketType: TicketType;
  priority: TicketPriority;
  title: string;
  description?: string;
  buildingId?: string;
  systemId?: string;
  equipmentId?: string;
  alarmId?: string;
  assignedTo?: string;
  assignedRole?: UserRole;
  dueDate?: Date;
  createdBy?: string;
}

export interface UpdateTicketDto {
  status?: TicketStatus;
  assignedTo?: string;
  assignedRole?: UserRole;
  dueDate?: Date;
  resolutionNotes?: string;
}

@Injectable()
export class TicketsService {
  private ticketCounter = 0;

  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepo: Repository<Ticket>,
  ) {}

  async create(dto: CreateTicketDto): Promise<Ticket> {
    const ticketNumber = await this.generateTicketNumber();

    const ticket = this.ticketRepo.create({
      ...dto,
      ticketNumber,
    });

    return this.ticketRepo.save(ticket);
  }

  async findAll(filters?: {
    status?: TicketStatus;
    priority?: TicketPriority;
    buildingId?: string;
    assignedTo?: string;
    type?: TicketType;
  }): Promise<Ticket[]> {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.priority) where.priority = filters.priority;
    if (filters?.buildingId) where.buildingId = filters.buildingId;
    if (filters?.assignedTo) where.assignedTo = filters.assignedTo;
    if (filters?.type) where.ticketType = filters.type;

    return this.ticketRepo.find({ where, order: { createdAt: 'DESC' }, take: 500 });
  }

  async findOne(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id } });
    if (!ticket) throw new NotFoundException(`Ticket not found: ${id}`);
    return ticket;
  }

  async update(id: string, dto: UpdateTicketDto): Promise<Ticket> {
    const ticket = await this.findOne(id);
    Object.assign(ticket, dto);

    if (dto.status === TicketStatus.IN_PROGRESS && !ticket.startedAt) {
      ticket.startedAt = new Date();
    }
    if (dto.status === TicketStatus.RESOLVED && !ticket.completedAt) {
      ticket.completedAt = new Date();
    }
    if (dto.status === TicketStatus.CLOSED && !ticket.closedAt) {
      ticket.closedAt = new Date();
    }

    return this.ticketRepo.save(ticket);
  }

  async remove(id: string): Promise<void> {
    const result = await this.ticketRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Ticket not found: ${id}`);
    }
  }

  // Check for duplicate active ticket
  async findActiveTicket(buildingId: string, systemId?: string): Promise<Ticket | null> {
    const where: any = {
      buildingId,
      status: TicketStatus.OPEN,
    };
    if (systemId) where.systemId = systemId;

    return this.ticketRepo.findOne({ where });
  }

  // Stats
  async getTicketStats(buildingId?: string): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    byPriority: Record<TicketPriority, number>;
    byType: Record<TicketType, number>;
  }> {
    const qb = this.ticketRepo.createQueryBuilder('t');
    if (buildingId) qb.andWhere('t.buildingId = :buildingId', { buildingId });

    const tickets = await qb.getMany();

    const byPriority = {} as Record<TicketPriority, number>;
    const byType = {} as Record<TicketType, number>;
    let open = 0, inProgress = 0, resolved = 0;

    tickets.forEach((t) => {
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
      byType[t.ticketType] = (byType[t.ticketType] || 0) + 1;
      if (t.status === TicketStatus.OPEN) open++;
      if (t.status === TicketStatus.IN_PROGRESS) inProgress++;
      if (t.status === TicketStatus.RESOLVED) resolved++;
    });

    return { total: tickets.length, open, inProgress, resolved, byPriority, byType };
  }

  private async generateTicketNumber(): Promise<string> {
    const year = new Date().getFullYear();
    this.ticketCounter++;
    return `BI-${year}-${String(this.ticketCounter).padStart(5, '0')}`;
  }
}
