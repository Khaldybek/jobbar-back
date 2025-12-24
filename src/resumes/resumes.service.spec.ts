import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { Resume, ResumeDocument } from './schemas/resume.schema';
import { ApplicationsService } from '../applications/applications.service';
import { Model } from 'mongoose';

describe('ResumesService', () => {
  let service: ResumesService;
  let model: Model<ResumeDocument>;

  const mockResume = {
    _id: '507f1f77bcf86cd799439011',
    userId: '507f1f77bcf86cd799439012',
    title: 'Senior Developer',
    salary: 120000,
    experience: 5,
    skills: ['Node.js', 'React'],
    education: 'Bachelor',
    location: 'New York',
    isActive: true,
    views: 0,
    isDeleted: false,
    save: jest.fn().mockResolvedValue(this),
  };

  const mockResumeModel = function (data: any) {
    return {
      ...data,
      save: jest.fn().mockResolvedValue({ ...mockResume, ...data }),
    };
  };

  Object.assign(mockResumeModel, {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  });

  const mockApplicationsService = {
    removeByResumeId: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        {
          provide: getModelToken(Resume.name),
          useValue: mockResumeModel,
        },
        {
          provide: ApplicationsService,
          useValue: mockApplicationsService,
        },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
    model = module.get<Model<ResumeDocument>>(getModelToken(Resume.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
    mockApplicationsService.removeByResumeId.mockClear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new resume', async () => {
      const createResumeDto = {
        title: 'Senior Developer',
        salary: 120000,
        experience: 5,
        skills: ['Node.js', 'React'],
        education: 'Bachelor',
        location: 'New York',
      };

      const result = await service.create(createResumeDto, '507f1f77bcf86cd799439012');
      expect(result).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return active resumes', async () => {
      mockResumeModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockResume]),
      });

      const result = await service.findAll();
      expect(result).toEqual([mockResume]);
      expect(mockResumeModel.find).toHaveBeenCalledWith({
        isDeleted: false,
        isActive: true,
      });
    });
  });

  describe('findOne', () => {
    it('should return a resume by id', async () => {
      mockResumeModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockResume),
      });

      const result = await service.findOne('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockResume);
    });

    it('should throw NotFoundException if resume not found', async () => {
      mockResumeModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update resume if user is owner', async () => {
      mockResumeModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockResume),
      });

      const updateData = { title: 'Updated Title' };
      const updatedResume = { ...mockResume, ...updateData };

      mockResumeModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(updatedResume),
      });

      const result = await service.update(
        '507f1f77bcf86cd799439011',
        updateData,
        '507f1f77bcf86cd799439012',
      );
      expect(result).toEqual(updatedResume);
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      mockResumeModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockResume),
      });

      await expect(
        service.update('507f1f77bcf86cd799439011', {}, 'different-user-id'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should delete resume and cascade delete applications', async () => {
      mockResumeModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockResume),
      });

      const deletedResume = { ...mockResume, isDeleted: true };
      mockResumeModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(deletedResume),
      });

      const result = await service.remove('507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012');
      
      expect(result.isDeleted).toBe(true);
      expect(mockApplicationsService.removeByResumeId).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });
});

