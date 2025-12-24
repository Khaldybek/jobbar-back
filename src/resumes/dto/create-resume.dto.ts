import { IsString, IsNotEmpty, IsNumber, IsArray, IsOptional, IsBoolean } from 'class-validator';
import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class CreateResumeDto {
  @Field()
  @IsString()
  @IsNotEmpty()
  title: string;

  @Field(() => Int)
  @IsNumber()
  @IsNotEmpty()
  salary: number;

  @Field(() => Int)
  @IsNumber()
  @IsNotEmpty()
  experience: number;

  @Field(() => [String])
  @IsArray()
  @IsNotEmpty()
  skills: string[];

  @Field()
  @IsString()
  @IsNotEmpty()
  education: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  location: string;

  @Field({ nullable: true, defaultValue: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

