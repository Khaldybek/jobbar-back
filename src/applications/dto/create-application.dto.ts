import { IsString, IsNotEmpty, IsMongoId } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateApplicationDto {
  @Field()
  @IsMongoId()
  @IsNotEmpty()
  vacancyId: string;

  @Field()
  @IsMongoId()
  @IsNotEmpty()
  resumeId: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  coverLetter: string;
}

