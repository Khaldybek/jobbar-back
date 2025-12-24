import { Resolver, Query, Mutation, Args, ID, Subscription } from '@nestjs/graphql';
import { UseGuards, Inject } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { ApplicationsService } from './applications.service';
import { Application } from './entities/application.entity';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver(() => Application)
export class ApplicationsResolver {
  constructor(
    private readonly applicationsService: ApplicationsService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => [Application])
  @UseGuards(JwtAuthGuard)
  async applications(@CurrentUser() user: any): Promise<Application[]> {
    let apps;
    if (user.role === 'admin') {
      apps = await this.applicationsService.findAll();
    } else if (user.role === 'employer') {
      apps = await this.applicationsService.findByEmployerId(user._id);
    } else {
      apps = await this.applicationsService.findByJobseekerId(user._id);
    }
    return apps as any;
  }

  @Query(() => Application)
  @UseGuards(JwtAuthGuard)
  async application(@Args('id', { type: () => ID }) id: string): Promise<Application> {
    return this.applicationsService.findOne(id) as any;
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async createApplication(
    @Args('input') createApplicationDto: CreateApplicationDto,
    @CurrentUser() user: any,
  ): Promise<Application> {
    const application = await this.applicationsService.create(createApplicationDto, user._id);
    
    // Преобразуем Mongoose документ в объект для публикации
    const applicationObj = (application as any).toObject ? (application as any).toObject() : application;
    
    // Публикуем событие для real-time обновления
    await this.pubSub.publish('applicationCreated', { 
      applicationCreated: {
        ...applicationObj,
        _id: (application as any)._id?.toString() || (application as any).id,
        employerId: (application as any).employerId?.toString() || applicationObj.employerId,
        jobseekerId: (application as any).jobseekerId?.toString() || applicationObj.jobseekerId,
        vacancyId: (application as any).vacancyId?.toString() || applicationObj.vacancyId,
        resumeId: (application as any).resumeId?.toString() || applicationObj.resumeId,
      }
    });
    
    return application as any;
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  async updateApplication(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') updateApplicationDto: UpdateApplicationDto,
    @CurrentUser() user: any,
  ): Promise<Application> {
    const application = await this.applicationsService.update(
      id,
      updateApplicationDto,
      user._id,
      user.role,
    );
    
    // Преобразуем Mongoose документ в объект для публикации
    const applicationObj = (application as any).toObject ? (application as any).toObject() : application;
    
    await this.pubSub.publish('applicationStatusChanged', {
      applicationStatusChanged: {
        ...applicationObj,
        _id: (application as any)._id?.toString() || (application as any).id,
        employerId: (application as any).employerId?.toString() || applicationObj.employerId,
        jobseekerId: (application as any).jobseekerId?.toString() || applicationObj.jobseekerId,
      }
    });
    
    return application as any;
  }

  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('jobseeker')
  async deleteApplication(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: any,
  ): Promise<Application> {
    return this.applicationsService.remove(id, user._id) as any;
  }

  @Subscription(() => Application, {
    filter: (payload, variables, context) => {
      const user = context.req?.user;
      
      // Если пользователь не авторизован, не отправляем событие
      if (!user) {
        return false;
      }
      
      // Админ видит все отклики
      if (user.role === 'admin') {
        return true;
      }
      
      // Работодатель видит отклики на свои вакансии
      if (user.role === 'employer') {
        const employerId = payload.applicationCreated?.employerId?.toString() || payload.applicationCreated?.employerId;
        const userId = user._id?.toString() || user._id;
        return employerId === userId;
      }
      
      // Соискатель видит только свои отклики
      if (user.role === 'jobseeker') {
        const jobseekerId = payload.applicationCreated?.jobseekerId?.toString() || payload.applicationCreated?.jobseekerId;
        const userId = user._id?.toString() || user._id;
        return jobseekerId === userId;
      }
      
      return false;
    },
  })
  @UseGuards(JwtAuthGuard)
  applicationCreated() {
    return this.pubSub.asyncIterator('applicationCreated');
  }

  @Subscription(() => Application, {
    filter: (payload, variables, context) => {
      const user = context.req?.user;
      
      // Если пользователь не авторизован, не отправляем событие
      if (!user) {
        return false;
      }
      
      // Админ видит все изменения
      if (user.role === 'admin') {
        return true;
      }
      
      // Работодатель видит изменения откликов на свои вакансии
      if (user.role === 'employer') {
        const employerId = payload.applicationStatusChanged?.employerId?.toString() || payload.applicationStatusChanged?.employerId;
        const userId = user._id?.toString() || user._id;
        return employerId === userId;
      }
      
      // Соискатель видит только изменения своих откликов
      if (user.role === 'jobseeker') {
        const jobseekerId = payload.applicationStatusChanged?.jobseekerId?.toString() || payload.applicationStatusChanged?.jobseekerId;
        const userId = user._id?.toString() || user._id;
        return jobseekerId === userId;
      }
      
      return false;
    },
  })
  @UseGuards(JwtAuthGuard)
  applicationStatusChanged() {
    return this.pubSub.asyncIterator('applicationStatusChanged');
  }
}

