import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApplicationsService } from './applications.service';
import { ApplicationsResolver } from './applications.resolver';
import { Application, ApplicationSchema } from './schemas/application.schema';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { ResumesModule } from '../resumes/resumes.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Application.name, schema: ApplicationSchema }]),
    forwardRef(() => VacanciesModule),
    forwardRef(() => ResumesModule),
  ],
  providers: [ApplicationsService, ApplicationsResolver],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}

