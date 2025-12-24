import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field(() => ID)
  _id: string;

  @Field()
  email: string;

  @Field()
  role: string;

  @Field()
  fullName: string;

  @Field()
  phone: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field()
  isVerified: boolean;

  @Field()
  isDeleted: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

