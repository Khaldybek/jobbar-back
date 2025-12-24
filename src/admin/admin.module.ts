import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminResolver } from './admin.resolver';
import { UsersModule } from '../users/users.module';
import { ResumesModule } from '../resumes/resumes.module';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { ApplicationsModule } from '../applications/applications.module';

@Module({
  imports: [UsersModule, ResumesModule, VacanciesModule, ApplicationsModule],
  providers: [AdminService, AdminResolver],
})
export class AdminModule {}

