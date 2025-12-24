import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type ResumeDocument = Resume & Document;

@Schema({ timestamps: true })
export class Resume {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  salary: number;

  @Prop({ required: true })
  experience: number;

  @Prop({ type: [String], required: true })
  skills: string[];

  @Prop({ required: true })
  education: string;

  @Prop({ required: true })
  location: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  views: number;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const ResumeSchema = SchemaFactory.createForClass(Resume);

