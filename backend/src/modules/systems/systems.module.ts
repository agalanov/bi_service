import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EngineeringSystem } from './entities/system.entity';
import { SystemThreshold } from './entities/system-threshold.entity';
import { SystemsService } from './systems.service';
import { SystemsController } from './systems.controller';

@Module({
  imports: [TypeOrmModule.forFeature([EngineeringSystem, SystemThreshold])],
  providers: [SystemsService],
  controllers: [SystemsController],
  exports: [SystemsService],
})
export class SystemsModule {}
