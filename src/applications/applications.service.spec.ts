import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { Application, ApplicationDocument } from './schemas/application.schema';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ResumesService } from '../resumes/resumes.service';
import { Model } from 'mongoose';

describe('ApplicationsService', () => {
  let service: ApplicationsService;
  let model: Model<ApplicationDocument>;
  let vacanciesService: VacanciesService;
  let resumesService: ResumesService;

  const mockApplication = {
    _id: '507f1f77bcf86cd799439011',
    vacancyId: '507f1f77bcf86cd799439012',
    resumeId: '507f1f77bcf86cd799439013',
    jobseekerId: '507f1f77bcf86cd799439014',
    employerId: '507f1f77bcf86cd799439015',
    status: 'pending',
    coverLetter: 'I am interested...',
    appliedAt: new Date(),
    isDeleted: false,
    save: jest.fn().mockResolvedValue(this),
  };

  const mockVacancy = {
    _id: '507f1f77bcf86cd799439012',
    employerId: '507f1f77bcf86cd799439015',
  };

  const mockResume = {
    _id: '507f1f77bcf86cd799439013',
    userId: '507f1f77bcf86cd799439014',
  };

  const mockApplicationModel = function (data: any) {
    return {
      ...data,
      save: jest.fn().mockResolvedValue({ ...mockApplication, ...data }),
    };
  };

  const mockFindOne = jest.fn();
  Object.assign(mockApplicationModel, {
    find: jest.fn(),
    findOne: mockFindOne,
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  });

  const mockVacanciesService = {
    findOne: jest.fn(),
  };

  const mockResumesService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        {
          provide: getModelToken(Application.name),
          useValue: mockApplicationModel,
        },
        {
          provide: VacanciesService,
          useValue: mockVacanciesService,
        },
        {
          provide: ResumesService,
          useValue: mockResumesService,
        },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
    model = module.get<Model<ApplicationDocument>>(getModelToken(Application.name));
    vacanciesService = module.get<VacanciesService>(VacanciesService);
    resumesService = module.get<ResumesService>(ResumesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    mockFindOne.mockClear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new application', async () => {
      const createApplicationDto = {
        vacancyId: '507f1f77bcf86cd799439012',
        resumeId: '507f1f77bcf86cd799439013',
        coverLetter: 'I am interested...',
      };

      mockVacanciesService.findOne.mockResolvedValue(mockVacancy as any);
      mockResumesService.findOne.mockResolvedValue(mockResume as any);
      mockFindOne.mockResolvedValueOnce(null);

      const result = await service.create(createApplicationDto, '507f1f77bcf86cd799439014');
      expect(result).toBeDefined();
    });

    it('should throw ForbiddenException if resume does not belong to jobseeker', async () => {
      const createApplicationDto = {
        vacancyId: '507f1f77bcf86cd799439012',
        resumeId: '507f1f77bcf86cd799439013',
        coverLetter: 'I am interested...',
      };

      mockVacanciesService.findOne.mockResolvedValue(mockVacancy as any);
      mockResumesService.findOne.mockResolvedValue(mockResume as any);

      await expect(
        service.create(createApplicationDto, 'different-user-id'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException if application already exists', async () => {
      const createApplicationDto = {
        vacancyId: '507f1f77bcf86cd799439012',
        resumeId: '507f1f77bcf86cd799439013',
        coverLetter: 'I am interested...',
      };

      mockVacanciesService.findOne.mockResolvedValue(mockVacancy as any);
      mockResumesService.findOne.mockResolvedValue(mockResume as any);
      mockFindOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockApplication),
      });

      await expect(
        service.create(createApplicationDto, '507f1f77bcf86cd799439014'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('should return an application by id', async () => {
      mockApplicationModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockApplication),
      });

      const result = await service.findOne('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockApplication);
    });

    it('should throw NotFoundException if application not found', async () => {
      mockApplicationModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });
});

