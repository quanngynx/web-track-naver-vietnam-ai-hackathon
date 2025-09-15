import type { TaskModel } from "../../contracts/models/tasks";

export interface DayTasksResponse {
  date: string;
  tasks: TaskModel[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface WeekDayData {
  date: string;
  tasks: TaskModel[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface WeekTasksResponse {
  startDate: string;
  endDate: string;
  days: WeekDayData[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface MonthWeekData {
  startDate: string;
  endDate: string;
  days: WeekDayData[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface MonthTasksResponse {
  month: number;
  year: number;
  weeks: MonthWeekData[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface CollisionTask {
  _id: string;
  title: string;
  status: string;
  deadline: string;
  estimatedTime: number;
  actualTime: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollisionsResponse {
  date: string;
  tasks: CollisionTask[];
  collisionCount: number;
  totalEstimatedTime: number;
}
