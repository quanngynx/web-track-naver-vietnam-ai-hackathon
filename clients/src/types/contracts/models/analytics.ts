export interface AnalyticsLogModel {
  _id: string;
  userId: string;
  taskId: string;
  completedAt: Date;
  estimatedTime: number; // in minutes
  actualTime: number; // in minutes
  productivityScore: number; // calculated score
  createdAt: Date;
  updatedAt: Date;
}
