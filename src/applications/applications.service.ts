import { Injectable, NotFoundException, ForbiddenException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Application, ApplicationDocument } from './schemas/application.schema';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ResumesService } from '../resumes/resumes.service';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name) private applicationModel: Model<ApplicationDocument>,
    @Inject(forwardRef(() => VacanciesService))
    private vacanciesService: VacanciesService,
    @Inject(forwardRef(() => ResumesService))
    private resumesService: ResumesService,
  ) {}

  async create(createApplicationDto: CreateApplicationDto, jobseekerId: string): Promise<ApplicationDocument> {
    const vacancy = await this.vacanciesService.findOne(createApplicationDto.vacancyId) as any;
    const resume = await this.resumesService.findOne(createApplicationDto.resumeId) as any;

    if (resume.userId.toString() !== jobseekerId) {
      throw new ForbiddenException('You can only use your own resume');
    }

    const existingApplication = await this.applicationModel.findOne({
      vacancyId: createApplicationDto.vacancyId,
      resumeId: createApplicationDto.resumeId,
      isDeleted: false,
    });

    if (existingApplication) {
      throw new ConflictException('You have already applied to this vacancy');
    }

    const application = new this.applicationModel({
      ...createApplicationDto,
      jobseekerId,
      employerId: vacancy.employerId,
    });

    return application.save();
  }

  async findAll(): Promise<ApplicationDocument[]> {
    return this.applicationModel.find({ isDeleted: false }).exec();
  }

  async findOne(id: string): Promise<ApplicationDocument> {
    const application = await this.applicationModel.findById(id).exec();
    if (!application || application.isDeleted) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }

  async findByJobseekerId(jobseekerId: string): Promise<ApplicationDocument[]> {
    return this.applicationModel.find({ jobseekerId, isDeleted: false }).exec();
  }

  async findByEmployerId(employerId: string): Promise<ApplicationDocument[]> {
    return this.applicationModel.find({ employerId, isDeleted: false }).exec();
  }

  async findByVacancyId(vacancyId: string): Promise<ApplicationDocument[]> {
    return this.applicationModel.find({ vacancyId, isDeleted: false }).exec();
  }

  async update(id: string, updateApplicationDto: UpdateApplicationDto, userId: string, userRole: string): Promise<ApplicationDocument> {
    const application = await this.findOne(id);

    if (userRole === 'employer' && application.employerId.toString() !== userId) {
      throw new ForbiddenException('You can only update applications for your vacancies');
    }

    if (userRole === 'jobseeker' && application.jobseekerId.toString() !== userId) {
      throw new ForbiddenException('You can only update your own applications');
    }

    if (updateApplicationDto.status && userRole === 'jobseeker') {
      throw new ForbiddenException('Only employers can change application status');
    }

    const updated = await this.applicationModel.findByIdAndUpdate(id, updateApplicationDto, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Application not found');
    }
    return updated;
  }

  async remove(id: string, userId: string): Promise<ApplicationDocument> {
    const application = await this.findOne(id);
    if (application.jobseekerId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own applications');
    }
    const updated = await this.applicationModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Application not found');
    }
    return updated;
  }

  /**
   * Удаляет все отклики, связанные с вакансией
   * Используется при каскадном удалении вакансии
   */
  async removeByVacancyId(vacancyId: string): Promise<void> {
    await this.applicationModel.updateMany(
      { vacancyId, isDeleted: false },
      { isDeleted: true }
    ).exec();
  }

  /**
   * Удаляет все отклики, связанные с резюме
   * Используется при каскадном удалении резюме
   */
  async removeByResumeId(resumeId: string): Promise<void> {
    await this.applicationModel.updateMany(
      { resumeId, isDeleted: false },
      { isDeleted: true }
    ).exec();
  }
}

