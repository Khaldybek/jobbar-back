import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
class SalaryRange {
  @Field(() => Int)
  from: number;

  @Field(() => Int)
  to: number;
}

@ObjectType()
export class Vacancy {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  employerId: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => SalaryRange)
  salary: SalaryRange;

  @Field()
  experience: string;

  @Field()
  location: string;

  @Field()
  employmentType: string;

  @Field(() => [String])
  skills: string[];

  @Field()
  isActive: boolean;

  @Field(() => Int)
  views: number;

  @Field()
  isDeleted: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

