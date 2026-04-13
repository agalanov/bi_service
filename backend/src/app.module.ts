import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

// Core modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BuildingsModule } from './modules/buildings/buildings.module';
import { SystemsModule } from './modules/systems/systems.module';
import { EquipmentModule } from './modules/equipment/equipment.module';
import { SensorsModule } from './modules/sensors/sensors.module';
import { TelemetryModule } from './modules/telemetry/telemetry.module';
import { AlarmsModule } from './modules/alarms/alarms.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ReportsModule } from './modules/reports/reports.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { DigitalTwinModule } from './modules/digital-twin/digital-twin.module';
import { MqttModule } from './modules/mqtt/mqtt.module';
import { SharedModule } from './shared/shared.module';

// Configuration
import { configuration } from './config/configuration';

// TypeORM Entities
import { User } from './modules/users/entities/user.entity';
import { RefreshToken } from './modules/users/entities/refresh-token.entity';
import { City } from './modules/buildings/entities/city.entity';
import { Complex } from './modules/buildings/entities/complex.entity';
import { Building } from './modules/buildings/entities/building.entity';
import { EngineeringSystem } from './modules/systems/entities/system.entity';
import { Equipment } from './modules/equipment/entities/equipment.entity';
import { Sensor } from './modules/sensors/entities/sensor.entity';
import { Alarm } from './modules/alarms/entities/alarm.entity';
import { Ticket } from './modules/tickets/entities/ticket.entity';
import { MaintenanceHistory } from './modules/equipment/entities/maintenance-history.entity';
import { EquipmentSwitch } from './modules/equipment/entities/equipment-switch.entity';
import { Notification } from './modules/notifications/entities/notification.entity';
import { AuditLog } from './modules/users/entities/audit-log.entity';
import { ReportTemplate } from './modules/reports/entities/report-template.entity';
import { Report } from './modules/reports/entities/report.entity';
import { SystemThreshold } from './modules/systems/entities/system-threshold.entity';
import { SlaConfig } from './modules/alarms/entities/sla-config.entity';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST', 'localhost'),
        port: configService.get('DATABASE_PORT', 5432),
        username: configService.get('DATABASE_USERNAME', 'bi_admin'),
        password: configService.get('DATABASE_PASSWORD', 'bi_secure_password_2026'),
        database: configService.get('DATABASE_NAME', 'bi_service'),
        entities: [
          User, RefreshToken,
          City, Complex, Building,
          EngineeringSystem, Equipment, Sensor,
          Alarm, Ticket,
          MaintenanceHistory, EquipmentSwitch,
          Notification, AuditLog,
          ReportTemplate, Report,
          SystemThreshold, SlaConfig,
        ],
        synchronize: configService.get('DATABASE_SYNC', false),
        logging: configService.get('DATABASE_LOGGING', false),
        ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
      }),
    }),

    // Schedule (cron jobs)
    ScheduleModule.forRoot(),

    // Rate Limiting
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get('THROTTLE_TTL', 60) * 1000,
            limit: configService.get('THROTTLE_LIMIT', 100),
          },
        ],
      }),
    }),

    // Shared Module (InfluxDB, Redis, etc.)
    SharedModule,

    // MQTT Module
    MqttModule,

    // Feature Modules
    AuthModule,
    UsersModule,
    BuildingsModule,
    SystemsModule,
    EquipmentModule,
    SensorsModule,
    TelemetryModule,
    AlarmsModule,
    TicketsModule,
    AnalyticsModule,
    ReportsModule,
    NotificationsModule,
    DigitalTwinModule,
  ],
})
export class AppModule {}
