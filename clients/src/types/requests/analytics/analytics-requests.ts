export interface GetCompletionRateRequest {
  userId?: string;
}

export interface GetProductivityRequest {
  range: 'week' | 'month';
  userId?: string;
}

export interface GetTimeUsageRequest {
  userId?: string;
}

export interface CreateAnalyticsLogRequest {
  userId: string;
  taskId: string;
  completedAt: string; // ISO 8601 format
  estimatedTime: number; // in minutes
  actualTime: number; // in minutes
  productivityScore: number;
}

export interface GetUserLogsRequest {
  userId: string;
  limit?: number; // max 100
}

export interface GetTaskLogsRequest {
  taskId: string;
}

export interface GetUserStatsRequest {
  userId: string;
}

export interface GetTopTasksRequest {
  userId: string;
  limit?: number; // max 100
}
