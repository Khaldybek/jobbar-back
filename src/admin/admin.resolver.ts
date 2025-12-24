import { Resolver, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class Statistics {
  @Field(() => Int)
  totalUsers: number;

  @Field(() => Int)
  totalJobseekers: number;

  @Field(() => Int)
  totalEmployers: number;

  @Field(() => Int)
  totalResumes: number;

  @Field(() => Int)
  totalVacancies: number;

  @Field(() => Int)
  totalApplications: number;

  @Field(() => Int)
  activeResumes: number;

  @Field(() => Int)
  activeVacancies: number;

  @Field(() => Int)
  pendingApplications: number;

  @Field(() => Int)
  acceptedApplications: number;
}

@Resolver(() => Statistics)
export class AdminResolver {
  constructor(private readonly adminService: AdminService) {}

  @Query(() => Statistics)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async statistics(): Promise<Statistics> {
    return this.adminService.getStatistics();
  }
}

