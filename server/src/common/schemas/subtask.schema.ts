import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type SubTaskDocument = {
  _id: string;
  title: string;
  status: 'pending' | 'completed';
  parentTaskId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class SubTask {
  @Prop({ required: true, trim: true, maxlength: 200 })
  title: string;

  @Prop({
    required: true,
    enum: ['pending', 'completed'],
    default: 'pending',
  })
  status: 'pending' | 'completed';

  @Prop({ required: true, type: Types.ObjectId, ref: 'Task' })
  parentTaskId: Types.ObjectId;
}

export const SubTaskSchema = SchemaFactory.createForClass(SubTask);

SubTaskSchema.index({ parentTaskId: 1 });
SubTaskSchema.index({ status: 1 });
SubTaskSchema.index({ parentTaskId: 1, status: 1 });
SubTaskSchema.index({ createdAt: -1 });
