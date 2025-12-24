import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type VacancyDocument = Vacancy & Document;

@Schema({ timestamps: true })
export class SalaryRange {
  @Prop({ required: true })
  from: number;

  @Prop({ required: true })
  to: number;
}

const SalaryRangeSchema = SchemaFactory.createForClass(SalaryRange);

@Schema({ timestamps: true })
export class Vacancy {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employerId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: SalaryRangeSchema, required: true })
  salary: SalaryRange;

  @Prop({ required: true })
  experience: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true, enum: ['full-time', 'part-time', 'remote'] })
  employmentType: string;

  @Prop({ type: [String], required: true })
  skills: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  views: number;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VacancySchema = SchemaFactory.createForClass(Vacancy);

