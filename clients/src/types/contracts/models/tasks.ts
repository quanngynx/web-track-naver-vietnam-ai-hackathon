export interface TaskModel {
  _id: string;
  title: string;
  description?: string;
  deadline: Date;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  status: "pending" | "in-progress" | "completed";
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}
