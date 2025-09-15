export interface GetDayTasksRequest {
  date: string; // YYYY-MM-DD format
  userId?: string;
}

export interface GetWeekTasksRequest {
  start: string; // YYYY-MM-DD format
  userId?: string;
}

export interface GetMonthTasksRequest {
  month: number; // 1-12
  year: number;
  userId?: string;
}

export interface GetCollisionsRequest {
  date: string; // YYYY-MM-DD format
  userId?: string;
}
