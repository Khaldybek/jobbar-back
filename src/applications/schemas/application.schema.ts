import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Vacancy } from '../../vacancies/schemas/vacancy.schema';
import { Resume } from '../../resumes/schemas/resume.schema';

export type ApplicationDocument = Application & Document;

@Schema({ timestamps: true })
export class Application {
  @Prop({ type: Types.ObjectId, ref: 'Vacancy', required: true })
  vacancyId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Resume', required: true })
  resumeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  jobseekerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employerId: Types.ObjectId;

  @Prop({
    default: 'pending',
    enum: ['pending', 'viewed', 'accepted', 'rejected'],
  })
  status: string;

  @Prop({ required: true })
  coverLetter: string;

  @Prop({ default: Date.now })
  appliedAt: Date;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);

