import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Chat {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  applicationId: string;

  @Field(() => ID)
  employerId: string;

  @Field(() => ID)
  jobseekerId: string;

  @Field()
  isDeleted: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

