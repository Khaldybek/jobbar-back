import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Message {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  chatId: string;

  @Field(() => ID)
  senderId: string;

  @Field()
  text: string;

  @Field()
  isRead: boolean;

  @Field()
  isDeleted: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

