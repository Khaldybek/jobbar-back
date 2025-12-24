import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { VacanciesService } from './vacancies.service';
import { Vacancy, VacancyDocument } from './schemas/vacancy.schema';
import { ApplicationsService } from '../applications/applications.service';
import { Model } from 'mongoose';

describe('VacanciesService', () => {
  let service: VacanciesService;
  let model: Model<VacancyDocument>;

  const mockVacancy = {
    _id: '507f1f77bcf86cd799439011',
    employerId: '507f1f77bcf86cd799439012',
    title: 'Senior Developer',
    description: 'We are looking for...',
    salary: { from: 100000, to: 150000 },
    experience: '5+ years',
    location: 'New York',
    employmentType: 'full-time',
    skills: ['Node.js', 'React'],
    isActive: true,
    views: 0,
    isDeleted: false,
    save: jest.fn().mockResolvedValue(this),
  };

  const mockVacancyModel = function (data: any) {
    return {
      ...data,
      save: jest.fn().mockResolvedValue({ ...mockVacancy, ...data }),
    };
  };

  Object.assign(mockVacancyModel, {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  });

  const mockApplicationsService = {
    removeByVacancyId: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VacanciesService,
        {
          provide: getModelToken(Vacancy.name),
          useValue: mockVacancyModel,
        },
        {
          provide: ApplicationsService,
          useValue: mockApplicationsService,
        },
      ],
    }).compile();

    service = module.get<VacanciesService>(VacanciesService);
    model = module.get<Model<VacancyDocument>>(getModelToken(Vacancy.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
    mockApplicationsService.removeByVacancyId.mockClear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new vacancy', async () => {
      const createVacancyDto = {
        title: 'Senior Developer',
        description: 'We are looking for...',
        salary: { from: 100000, to: 150000 },
        experience: '5+ years',
        location: 'New York',
        employmentType: 'full-time',
        skills: ['Node.js', 'React'],
      };

      const result = await service.create(createVacancyDto, '507f1f77bcf86cd799439012');
      expect(result).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return active vacancies', async () => {
      mockVacancyModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockVacancy]),
      });

      const result = await service.findAll();
      expect(result).toEqual([mockVacancy]);
    });
  });

  describe('incrementViews', () => {
    it('should increment views count', async () => {
      const updatedVacancy = { ...mockVacancy, views: 1 };
      mockVacancyModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(updatedVacancy),
      });

      const result = await service.incrementViews('507f1f77bcf86cd799439011');
      expect(result.views).toBe(1);
      expect(mockVacancyModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        { $inc: { views: 1 } },
        { new: true },
      );
    });
  });

  describe('remove', () => {
    it('should delete vacancy and cascade delete applications', async () => {
      mockVacancyModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockVacancy),
      });

      const deletedVacancy = { ...mockVacancy, isDeleted: true };
      mockVacancyModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(deletedVacancy),
      });

      const result = await service.remove('507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012');
      
      expect(result.isDeleted).toBe(true);
      expect(mockApplicationsService.removeByVacancyId).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });
});

