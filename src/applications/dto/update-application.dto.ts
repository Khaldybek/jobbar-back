import { IsEnum, IsOptional } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateApplicationDto {
  @Field({ nullable: true })
  @IsEnum(['pending', 'viewed', 'accepted', 'rejected'])
  @IsOptional()
  status?: string;
}

