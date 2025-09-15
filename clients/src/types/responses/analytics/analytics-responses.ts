export interface CompletionRateResponse {
  completionRate: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface ProductivityDataPoint {
  period: string;
  completedTasks: number;
  averageProductivity: number;
  totalEstimatedTime: number;
  totalActualTime: number;
}

export interface ProductivityResponse {
  range: 'week' | 'month';
  data: ProductivityDataPoint[];
}

export interface TimeUsageTask {
  taskId: string;
  title: string;
  estimatedTime: number;
  actualTime: number;
  difference: number;
  efficiency: number;
}

export interface TimeUsageResponse {
  totalEstimatedTime: number;
  totalActualTime: number;
  efficiencyRatio: number;
  timeDifference: number;
  averageEstimatedTime: number;
  averageActualTime: number;
  tasks: TimeUsageTask[];
}

export interface AnalyticsLog {
  _id: string;
  userId: string;
  taskId: string;
  completedAt: string;
  estimatedTime: number;
  actualTime: number;
  productivityScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnalyticsLogResponse {
  log: AnalyticsLog;
  message: string;
}

export interface UserLogsResponse {
  logs: AnalyticsLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TaskLogsResponse {
  logs: AnalyticsLog[];
  taskId: string;
  totalLogs: number;
}

export interface UserStatsResponse {
  userId: string;
  totalTasks: number;
  completedTasks: number;
  averageProductivity: number;
  totalEstimatedTime: number;
  totalActualTime: number;
  efficiencyRatio: number;
  completionRate: number;
}

export interface TopTask {
  taskId: string;
  title: string;
  averageProductivity: number;
  totalCompleted: number;
  averageActualTime: number;
  efficiency: number;
}

export interface TopTasksResponse {
  tasks: TopTask[];
  userId: string;
  totalTasks: number;
}
