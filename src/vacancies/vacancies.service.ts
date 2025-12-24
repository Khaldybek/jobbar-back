import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Vacancy, VacancyDocument } from './schemas/vacancy.schema';
import { CreateVacancyDto } from './dto/create-vacancy.dto';
import { ApplicationsService } from '../applications/applications.service';

@Injectable()
export class VacanciesService {
  constructor(
    @InjectModel(Vacancy.name) private vacancyModel: Model<VacancyDocument>,
    @Inject(forwardRef(() => ApplicationsService))
    private applicationsService: ApplicationsService,
  ) {}

  async create(createVacancyDto: CreateVacancyDto, employerId: string): Promise<Vacancy> {
    const vacancy = new this.vacancyModel({
      ...createVacancyDto,
      employerId,
    });
    return vacancy.save();
  }

  async findAll(): Promise<Vacancy[]> {
    return this.vacancyModel.find({ isDeleted: false, isActive: true }).exec();
  }

  async findOne(id: string): Promise<Vacancy> {
    const vacancy = await this.vacancyModel.findById(id).exec();
    if (!vacancy || vacancy.isDeleted) {
      throw new NotFoundException('Vacancy not found');
    }
    return vacancy;
  }

  async findByEmployerId(employerId: string): Promise<Vacancy[]> {
    return this.vacancyModel.find({ employerId, isDeleted: false }).exec();
  }

  async update(id: string, updateData: Partial<Vacancy>, employerId: string): Promise<Vacancy> {
    const vacancy = await this.findOne(id);
    if (vacancy.employerId.toString() !== employerId) {
      throw new ForbiddenException('You can only update your own vacancies');
    }
    const updated = await this.vacancyModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Vacancy not found');
    }
    return updated;
  }

  async incrementViews(id: string): Promise<Vacancy> {
    const updated = await this.vacancyModel.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Vacancy not found');
    }
    return updated;
  }

  async remove(id: string, employerId: string): Promise<Vacancy> {
    const vacancy = await this.findOne(id);
    if (vacancy.employerId.toString() !== employerId) {
      throw new ForbiddenException('You can only delete your own vacancies');
    }
    
    // Каскадное удаление: удаляем все отклики на эту вакансию
    await this.applicationsService.removeByVacancyId(id);
    
    const updated = await this.vacancyModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Vacancy not found');
    }
    return updated;
  }
}

