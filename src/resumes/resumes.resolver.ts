import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { Resume } from './entities/resume.entity';
import { CreateResumeDto } from './dto/create-resume.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => Resume)
export class ResumesResolver {
  constructor(private readonly resumesService: ResumesService) {}

  @Query(() => [Resume])
  async resumes(): Promise<Resume[]> {
    return this.resumesService.findAll() as any;
  }

  @Query(() => Resume)
  async resume(@Args('id', { type: () => ID }) id: string): Promise<Resume> {
    const resume = await this.resumesService.findOne(id);
    await this.resumesService.incrementViews(id);
    return resume as any;
  }

  @Query(() => [Resume])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async myResumes(@CurrentUser() user: any): Promise<Resume[]> {
    return this.resumesService.findByUserId(user._id) as any;
  }

  @Mutation(() => Resume)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async createResume(
    @Args('input') createResumeDto: CreateResumeDto,
    @CurrentUser() user: any,
  ): Promise<Resume> {
    return this.resumesService.create(createResumeDto, user._id) as any;
  }

  @Mutation(() => Resume)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async updateResume(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') updateData: CreateResumeDto,
    @CurrentUser() user: any,
  ): Promise<Resume> {
    return this.resumesService.update(id, updateData, user._id) as any;
  }

  @Mutation(() => Resume)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async deleteResume(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: any,
  ): Promise<Resume> {
    return this.resumesService.remove(id, user._id) as any;
  }
}

