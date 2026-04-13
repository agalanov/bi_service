import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alarm } from './entities/alarm.entity';
import { SlaConfig } from './entities/sla-config.entity';
import { AlarmsService } from './alarms.service';
import { AlarmsController } from './alarms.controller';
import { AlarmProcessorService } from './alarm-processor.service';

@Module({
  imports: [TypeOrmModule.forFeature([Alarm, SlaConfig])],
  providers: [AlarmsService, AlarmProcessorService],
  controllers: [AlarmsController],
  exports: [AlarmsService, AlarmProcessorService],
})
export class AlarmsModule {}
