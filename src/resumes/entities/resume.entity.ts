import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class Resume {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  userId: string;

  @Field()
  title: string;

  @Field(() => Int)
  salary: number;

  @Field(() => Int)
  experience: number;

  @Field(() => [String])
  skills: string[];

  @Field()
  education: string;

  @Field()
  location: string;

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

