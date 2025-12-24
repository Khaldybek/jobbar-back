import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Application {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  vacancyId: string;

  @Field(() => ID)
  resumeId: string;

  @Field(() => ID)
  jobseekerId: string;

  @Field(() => ID)
  employerId: string;

  @Field()
  status: string;

  @Field()
  coverLetter: string;

  @Field()
  appliedAt: Date;

  @Field()
  isDeleted: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

