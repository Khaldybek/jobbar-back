import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VacanciesService } from './vacancies.service';
import { VacanciesResolver } from './vacancies.resolver';
import { Vacancy, VacancySchema } from './schemas/vacancy.schema';
import { ApplicationsModule } from '../applications/applications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Vacancy.name, schema: VacancySchema }]),
    forwardRef(() => ApplicationsModule),
  ],
  providers: [VacanciesService, VacanciesResolver],
  exports: [VacanciesService],
})
export class VacanciesModule {}

