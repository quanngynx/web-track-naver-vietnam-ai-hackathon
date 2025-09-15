import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type AnalyticsLogDocument = {
  _id: string;
  userId: Types.ObjectId;
  taskId: Types.ObjectId;
  completedAt: Date;
  estimatedTime: number; // in minutes
  actualTime: number; // in minutes
  productivityScore: number; // calculated score
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class AnalyticsLog {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Task' })
  taskId: Types.ObjectId;

  @Prop({ required: true })
  completedAt: Date;

  @Prop({ required: true, min: 0 })
  estimatedTime: number;

  @Prop({ required: true, min: 0 })
  actualTime: number;

  @Prop({ required: true, min: 0, max: 100 })
  productivityScore: number;
}

export const AnalyticsLogSchema = SchemaFactory.createForClass(AnalyticsLog);

AnalyticsLogSchema.index({ userId: 1 });
AnalyticsLogSchema.index({ taskId: 1 });
AnalyticsLogSchema.index({ completedAt: -1 });
AnalyticsLogSchema.index({ userId: 1, completedAt: -1 });
AnalyticsLogSchema.index({ productivityScore: -1 });
AnalyticsLogSchema.index({ userId: 1, productivityScore: -1 });
