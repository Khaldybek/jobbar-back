import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { ResumesService } from '../resumes/resumes.service';
import { VacanciesService } from '../vacancies/vacancies.service';
import { ApplicationsService } from '../applications/applications.service';

@Injectable()
export class AdminService {
  constructor(
    private usersService: UsersService,
    private resumesService: ResumesService,
    private vacanciesService: VacanciesService,
    private applicationsService: ApplicationsService,
  ) {}

  async getStatistics() {
    const users = await this.usersService.findAll();
    const resumes = await this.resumesService.findAll();
    const vacancies = await this.vacanciesService.findAll();
    const applications = await this.applicationsService.findAll();

    return {
      totalUsers: users.length,
      totalJobseekers: users.filter(u => u.role === 'jobseeker').length,
      totalEmployers: users.filter(u => u.role === 'employer').length,
      totalResumes: resumes.length,
      totalVacancies: vacancies.length,
      totalApplications: applications.length,
      activeResumes: resumes.filter(r => r.isActive).length,
      activeVacancies: vacancies.filter(v => v.isActive).length,
      pendingApplications: applications.filter(a => a.status === 'pending').length,
      acceptedApplications: applications.filter(a => a.status === 'accepted').length,
    };
  }
}

