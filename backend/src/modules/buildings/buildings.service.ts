import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from './entities/city.entity';
import { Complex } from './entities/complex.entity';
import { Building } from './entities/building.entity';
import { BuildingStatus } from '../../common/enums/bms.enum';

export interface CreateCityDto {
  name: string;
  code: string;
  timezone?: string;
}

export interface CreateComplexDto {
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  cityId: string;
}

export interface CreateBuildingDto {
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  totalArea?: number;
  floors?: number;
  apartments?: number;
  residentsCount?: number;
  commissioningDate?: Date;
  complexId?: string;
  cityId?: string;
}

export interface UpdateBuildingDto {
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  totalArea?: number;
  floors?: number;
  apartments?: number;
  residentsCount?: number;
  status?: BuildingStatus;
  commissioningDate?: Date;
}

@Injectable()
export class BuildingsService {
  constructor(
    @InjectRepository(City)
    private readonly cityRepo: Repository<City>,
    @InjectRepository(Complex)
    private readonly complexRepo: Repository<Complex>,
    @InjectRepository(Building)
    private readonly buildingRepo: Repository<Building>,
  ) {}

  // City operations
  async createCity(dto: CreateCityDto): Promise<City> {
    const city = this.cityRepo.create(dto);
    return this.cityRepo.save(city);
  }

  async getCities(): Promise<City[]> {
    return this.cityRepo.find({ order: { name: 'ASC' } });
  }

  async getCity(id: string): Promise<City> {
    const city = await this.cityRepo.findOne({ where: { id } });
    if (!city) throw new NotFoundException(`City not found: ${id}`);
    return city;
  }

  // Complex operations
  async createComplex(dto: CreateComplexDto): Promise<Complex> {
    const complex = this.complexRepo.create(dto);
    return this.complexRepo.save(complex);
  }

  async getComplexes(cityId?: string): Promise<Complex[]> {
    const where = cityId ? { cityId } : {};
    return this.complexRepo.find({ where, relations: ['city'], order: { name: 'ASC' } });
  }

  async getComplex(id: string): Promise<Complex> {
    const complex = await this.complexRepo.findOne({ where: { id }, relations: ['city'] });
    if (!complex) throw new NotFoundException(`Complex not found: ${id}`);
    return complex;
  }

  // Building operations
  async createBuilding(dto: CreateBuildingDto): Promise<Building> {
    const building = this.buildingRepo.create(dto);
    return this.buildingRepo.save(building);
  }

  async getBuildings(filters?: {
    cityId?: string;
    complexId?: string;
    status?: BuildingStatus;
  }): Promise<Building[]> {
    const where: any = {};
    if (filters?.cityId) where.cityId = filters.cityId;
    if (filters?.complexId) where.complexId = filters.complexId;
    if (filters?.status) where.status = filters.status;

    return this.buildingRepo.find({
      where,
      relations: ['city', 'complex'],
      order: { name: 'ASC' },
    });
  }

  async getBuilding(id: string): Promise<Building> {
    const building = await this.buildingRepo.findOne({
      where: { id },
      relations: ['city', 'complex', 'systems'],
    });
    if (!building) throw new NotFoundException(`Building not found: ${id}`);
    return building;
  }

  async updateBuilding(id: string, dto: UpdateBuildingDto): Promise<Building> {
    const building = await this.getBuilding(id);
    Object.assign(building, dto);
    return this.buildingRepo.save(building);
  }

  async deleteBuilding(id: string): Promise<void> {
    const result = await this.buildingRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Building not found: ${id}`);
    }
  }

  async updateBuildingStatus(id: string, status: BuildingStatus): Promise<Building> {
    return this.updateBuilding(id, { status });
  }

  // Statistics
  async getBuildingStats(): Promise<{
    total: number;
    byStatus: Record<BuildingStatus, number>;
    byCity: { cityId: string; cityName: string; count: number }[];
  }> {
    const total = await this.buildingRepo.count();

    const byStatusRaw = await this.buildingRepo
      .createQueryBuilder('b')
      .select('b.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('b.status')
      .getRawMany();

    const byStatus = {} as Record<BuildingStatus, number>;
    byStatusRaw.forEach((row) => {
      byStatus[row.status] = parseInt(row.count);
    });

    const byCity = await this.buildingRepo
      .createQueryBuilder('b')
      .innerJoinAndSelect('b.city', 'c')
      .select('c.id', 'cityId')
      .addSelect('c.name', 'cityName')
      .addSelect('COUNT(*)', 'count')
      .groupBy('c.id')
      .addGroupBy('c.name')
      .getRawMany();

    return {
      total,
      byStatus,
      byCity: byCity.map((row) => ({
        cityId: row.cityId,
        cityName: row.cityName,
        count: parseInt(row.count),
      })),
    };
  }
}
