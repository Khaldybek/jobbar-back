import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResumesService } from './resumes.service';
import { ResumesResolver } from './resumes.resolver';
import { Resume, ResumeSchema } from './schemas/resume.schema';
import { ApplicationsModule } from '../applications/applications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Resume.name, schema: ResumeSchema }]),
    forwardRef(() => ApplicationsModule),
  ],
  providers: [ResumesService, ResumesResolver],
  exports: [ResumesService],
})
export class ResumesModule {}

