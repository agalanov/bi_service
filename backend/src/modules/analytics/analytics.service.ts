import { Injectable } from '@nestjs/common';
import { InfluxDBService } from '../../shared/services/influxdb.service';

export interface KpiData {
  uptime: number;
  mttr: number;
  totalAlarms: number;
  criticalAlarms: number;
  avgResponseTime: number;
  energyPerM2: number;
  heatPerM2: number;
  waterPerResident: number;
}

export interface BuildingRating {
  buildingId: string;
  buildingName: string;
  alarmsCount: number;
  downtimeMinutes: number;
  score: number;
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly influxDBService: InfluxDBService) {}

  async getKpi(buildingId?: string, period: string = '-30d'): Promise<KpiData> {
    // Uptime: процент времени без аварий
    const uptime = await this.calculateUptime(buildingId, period);

    // MTTR: среднее время восстановления
    const mttr = await this.calculateMTTR(buildingId, period);

    // Тревоги
    const totalAlarms = await this.countAlarms(buildingId, period);
    const criticalAlarms = await this.countAlarms(buildingId, period, 'critical');

    // Энергоаналитика (заглушки для демо)
    const energyPerM2 = 15.5;
    const heatPerM2 = 0.08;
    const waterPerResident = 3.2;

    return {
      uptime,
      mttr,
      totalAlarms,
      criticalAlarms,
      avgResponseTime: 12,
      energyPerM2,
      heatPerM2,
      waterPerResident,
    };
  }

  async getBuildingRanking(limit: number = 10): Promise<BuildingRating[]> {
    // Рейтинг аварийности — заглушка для демо
    const buildings = Array.from({ length: limit }, (_, i) => ({
      buildingId: `building-${i + 1}`,
      buildingName: `Дом ${i + 1}`,
      alarmsCount: Math.floor(Math.random() * 50) + 1,
      downtimeMinutes: Math.floor(Math.random() * 1000),
      score: Math.floor(Math.random() * 100),
    }));

    return buildings.sort((a, b) => b.alarmsCount - a.alarmsCount);
  }

  async getDowntimeAnalysis(buildingId?: string, period: string = '-30d'): Promise<any> {
    return {
      totalDowntime: 120,
      frequency: 5,
      byReason: {
        equipment_failure: 45,
        maintenance: 30,
        power_outage: 25,
        other: 20,
      },
      bySystem: {
        itp: 40,
        gvs: 30,
        hvs: 25,
        dg: 15,
        other: 10,
      },
    };
  }

  async getEnergyAnalytics(buildingId?: string, period: string = '-30d'): Promise<any> {
    return {
      electricity: {
        total: 15000,
        perM2: 15.5,
        trend: 'down',
      },
      heat: {
        total: 80,
        perM2: 0.08,
        trend: 'stable',
      },
      water: {
        total: 3200,
        perResident: 3.2,
        trend: 'up',
      },
    };
  }

  async compareBuildings(buildingIds: string[], metric: string, period: string = '-7d'): Promise<any[]> {
    return this.influxDBService.compareSensors(
      buildingIds.map((id) => `${id}:${metric}`),
      period,
    );
  }

  private async calculateUptime(buildingId?: string, period: string = '-30d'): Promise<number> {
    // Для демо — случайное значение 95-99.9%
    return 95 + Math.random() * 4.9;
  }

  private async calculateMTTR(buildingId?: string, period: string = '-30d'): Promise<number> {
    // Для демо — среднее время восстановления 15-45 минут
    return 15 + Math.random() * 30;
  }

  private async countAlarms(buildingId?: string, period: string, alarmClass?: string): Promise<number> {
    // Для демо
    return Math.floor(Math.random() * 100) + 10;
  }
}
