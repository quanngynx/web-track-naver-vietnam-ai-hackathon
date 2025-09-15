import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type TaskDocument = {
  _id: string;
  title: string;
  description?: string;
  deadline: Date;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
  userId: Types.ObjectId;
};

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true, trim: true, maxlength: 200 })
  title: string;

  @Prop({ trim: true, maxlength: 1000 })
  description?: string;

  @Prop({ required: true })
  deadline: Date;

  @Prop({ min: 0, default: 0 })
  estimatedTime?: number;

  @Prop({ min: 0, default: 0 })
  actualTime?: number;

  @Prop({
    required: true,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending',
  })
  status: 'pending' | 'in-progress' | 'completed';

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.index({ userId: 1 });
TaskSchema.index({ status: 1 });
TaskSchema.index({ deadline: 1 });
TaskSchema.index({ userId: 1, status: 1 });
TaskSchema.index({ userId: 1, deadline: 1 });
TaskSchema.index({ createdAt: -1 });
TaskSchema.index({ deadline: 1, status: 1 });
TaskSchema.index({ userId: 1, deadline: 1, status: 1 });
