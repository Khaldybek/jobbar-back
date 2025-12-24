import { IsString, IsNotEmpty, IsNumber, IsArray, IsEnum, IsObject, ValidateNested } from 'class-validator';
import { InputType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';

@InputType()
class SalaryRangeInput {
  @Field(() => Int)
  @IsNumber()
  @IsNotEmpty()
  from: number;

  @Field(() => Int)
  @IsNumber()
  @IsNotEmpty()
  to: number;
}

@InputType()
export class CreateVacancyDto {
  @Field()
  @IsString()
  @IsNotEmpty()
  title: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  description: string;

  @Field(() => SalaryRangeInput)
  @IsObject()
  @ValidateNested()
  @Type(() => SalaryRangeInput)
  salary: SalaryRangeInput;

  @Field()
  @IsString()
  @IsNotEmpty()
  experience: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  location: string;

  @Field()
  @IsEnum(['full-time', 'part-time', 'remote'])
  employmentType: string;

  @Field(() => [String])
  @IsArray()
  @IsNotEmpty()
  skills: string[];
}

