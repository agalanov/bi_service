import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { TicketScenariosService } from './ticket-scenarios.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket])],
  providers: [TicketsService, TicketScenariosService],
  controllers: [TicketsController],
  exports: [TicketsService, TicketScenariosService],
})
export class TicketsModule {}
