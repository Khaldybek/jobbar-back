import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VacanciesService } from './vacancies.service';
import { Vacancy } from './entities/vacancy.entity';
import { CreateVacancyDto } from './dto/create-vacancy.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => Vacancy)
export class VacanciesResolver {
  constructor(private readonly vacanciesService: VacanciesService) {}

  @Query(() => [Vacancy])
  async vacancies(): Promise<Vacancy[]> {
    return this.vacanciesService.findAll() as any;
  }

  @Query(() => Vacancy)
  async vacancy(@Args('id', { type: () => ID }) id: string): Promise<Vacancy> {
    const vacancy = await this.vacanciesService.findOne(id);
    await this.vacanciesService.incrementViews(id);
    return vacancy as any;
  }

  @Query(() => [Vacancy])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('employer')
  async myVacancies(@CurrentUser() user: any): Promise<Vacancy[]> {
    return this.vacanciesService.findByEmployerId(user._id) as any;
  }

  @Mutation(() => Vacancy)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('employer')
  async createVacancy(
    @Args('input') createVacancyDto: CreateVacancyDto,
    @CurrentUser() user: any,
  ): Promise<Vacancy> {
    return this.vacanciesService.create(createVacancyDto, user._id) as any;
  }

  @Mutation(() => Vacancy)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('employer')
  async updateVacancy(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') updateData: CreateVacancyDto,
    @CurrentUser() user: any,
  ): Promise<Vacancy> {
    return this.vacanciesService.update(id, updateData, user._id) as any;
  }

  @Mutation(() => Vacancy)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('employer')
  async deleteVacancy(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: any,
  ): Promise<Vacancy> {
    return this.vacanciesService.remove(id, user._id) as any;
  }
}

