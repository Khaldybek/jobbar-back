import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Resume, ResumeDocument } from './schemas/resume.schema';
import { CreateResumeDto } from './dto/create-resume.dto';
import { ApplicationsService } from '../applications/applications.service';

@Injectable()
export class ResumesService {
  constructor(
    @InjectModel(Resume.name) private resumeModel: Model<ResumeDocument>,
    @Inject(forwardRef(() => ApplicationsService))
    private applicationsService: ApplicationsService,
  ) {}

  async create(createResumeDto: CreateResumeDto, userId: string): Promise<Resume> {
    const resume = new this.resumeModel({
      ...createResumeDto,
      userId,
    });
    return resume.save();
  }

  async findAll(): Promise<Resume[]> {
    return this.resumeModel.find({ isDeleted: false, isActive: true }).exec();
  }

  async findOne(id: string): Promise<Resume> {
    const resume = await this.resumeModel.findById(id).exec();
    if (!resume || resume.isDeleted) {
      throw new NotFoundException('Resume not found');
    }
    return resume;
  }

  async findByUserId(userId: string): Promise<Resume[]> {
    return this.resumeModel.find({ userId, isDeleted: false }).exec();
  }

  async update(id: string, updateData: Partial<Resume>, userId: string): Promise<Resume> {
    const resume = await this.findOne(id);
    if (resume.userId.toString() !== userId) {
      throw new ForbiddenException('You can only update your own resume');
    }
    const updated = await this.resumeModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Resume not found');
    }
    return updated;
  }

  async incrementViews(id: string): Promise<Resume> {
    const updated = await this.resumeModel.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Resume not found');
    }
    return updated;
  }

  async remove(id: string, userId: string): Promise<Resume> {
    const resume = await this.findOne(id);
    if (resume.userId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own resume');
    }
    
    // Каскадное удаление: удаляем все отклики с этим резюме
    await this.applicationsService.removeByResumeId(id);
    
    const updated = await this.resumeModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Resume not found');
    }
    return updated;
  }
}

