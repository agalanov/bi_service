import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SensorCurrentValue } from './entities/sensor-current-value.entity';
import { TelemetryService } from './telemetry.service';
import { TelemetryController } from './telemetry.controller';
import { InfluxDBService } from '../../shared/services/influxdb.service';

@Module({
  imports: [TypeOrmModule.forFeature([SensorCurrentValue])],
  providers: [TelemetryService],
  controllers: [TelemetryController],
  exports: [TelemetryService],
})
export class TelemetryModule {}
