import { IsString, IsNotEmpty } from 'class-validator';
import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class CreateMessageDto {
  @Field(() => ID)
  @IsString()
  @IsNotEmpty()
  applicationId: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  text: string;
}

