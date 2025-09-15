import { BaseApi } from "../../../common/lib/axios";
import { BASE_URL_SERVER } from "../../../common/venv";
import type {
  GetDayTasksRequest,
  GetWeekTasksRequest,
  GetMonthTasksRequest,
  GetCollisionsRequest,
  GetCompletionRateRequest,
  GetProductivityRequest,
  GetTimeUsageRequest,
  CreateAnalyticsLogRequest,
  GetUserLogsRequest,
  GetTaskLogsRequest,
  GetUserStatsRequest,
  GetTopTasksRequest,
} from "../../../types/requests/analytics";
import type {
  DayTasksResponse,
  WeekTasksResponse,
  MonthTasksResponse,
  CollisionsResponse,
  CompletionRateResponse,
  ProductivityResponse,
  TimeUsageResponse,
  CreateAnalyticsLogResponse,
  UserLogsResponse,
  TaskLogsResponse,
  UserStatsResponse,
  TopTasksResponse,
} from "../../../types/responses/analytics";

class AnalyticsApi extends BaseApi {
  /**
   * Get tasks for a specific day
   * @param params Date and optional user filter
   * @returns Promise<DayTasksResponse | null>
   */
  async getDayTasks(params: GetDayTasksRequest): Promise<DayTasksResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('date', params.date);
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/calendar/day?${queryParams.toString()}`;
      return await this.tryGet<DayTasksResponse>(url);
    } catch (error) {
      console.error('Error fetching day tasks:', error);
      return null;
    }
  }

  /**
   * Get tasks for a week starting from specific date
   * @param params Start date and optional user filter
   * @returns Promise<WeekTasksResponse | null>
   */
  async getWeekTasks(params: GetWeekTasksRequest): Promise<WeekTasksResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('start', params.start);
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/calendar/week?${queryParams.toString()}`;
      return await this.tryGet<WeekTasksResponse>(url);
    } catch (error) {
      console.error('Error fetching week tasks:', error);
      return null;
    }
  }

  /**
   * Get tasks for a specific month
   * @param params Month, year and optional user filter
   * @returns Promise<MonthTasksResponse | null>
   */
  async getMonthTasks(params: GetMonthTasksRequest): Promise<MonthTasksResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('month', params.month.toString());
      queryParams.append('year', params.year.toString());
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/calendar/month?${queryParams.toString()}`;
      return await this.tryGet<MonthTasksResponse>(url);
    } catch (error) {
      console.error('Error fetching month tasks:', error);
      return null;
    }
  }

  /**
   * Check for deadline conflicts on a specific day
   * @param params Date and optional user filter
   * @returns Promise<CollisionsResponse | null>
   */
  async getDeadlineCollisions(params: GetCollisionsRequest): Promise<CollisionsResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('date', params.date);
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/calendar/collisions?${queryParams.toString()}`;
      return await this.tryGet<CollisionsResponse>(url);
    } catch (error) {
      console.error('Error fetching deadline collisions:', error);
      return null;
    }
  }

  // ==================== ANALYTICS MODULE ====================

  /**
   * Get overall completion rate
   * @param params Optional user filter
   * @returns Promise<CompletionRateResponse | null>
   */
  async getCompletionRate(params: GetCompletionRateRequest = {}): Promise<CompletionRateResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/analytics/completion-rate${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await this.tryGet<CompletionRateResponse>(url);
    } catch (error) {
      console.error('Error fetching completion rate:', error);
      return null;
    }
  }

  /**
   * Get productivity chart data
   * @param params Range (week/month) and optional user filter
   * @returns Promise<ProductivityResponse | null>
   */
  async getProductivityChart(params: GetProductivityRequest): Promise<ProductivityResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('range', params.range);
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/analytics/productivity?${queryParams.toString()}`;
      return await this.tryGet<ProductivityResponse>(url);
    } catch (error) {
      console.error('Error fetching productivity chart:', error);
      return null;
    }
  }

  /**
   * Get time usage statistics
   * @param params Optional user filter
   * @returns Promise<TimeUsageResponse | null>
   */
  async getTimeUsage(params: GetTimeUsageRequest = {}): Promise<TimeUsageResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      if (params.userId) queryParams.append('userId', params.userId);
      
      const url = `${BASE_URL_SERVER}/api/analytics/time-usage${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await this.tryGet<TimeUsageResponse>(url);
    } catch (error) {
      console.error('Error fetching time usage:', error);
      return null;
    }
  }

  // ==================== ANALYTICS LOGS ====================

  /**
   * Create analytics log entry
   * @param data Analytics log data
   * @returns Promise<CreateAnalyticsLogResponse | null>
   */
  async createAnalyticsLog(data: CreateAnalyticsLogRequest): Promise<CreateAnalyticsLogResponse | null> {
    try {
      const url = `${BASE_URL_SERVER}/api/analytics/logs`;
      return await this.tryPost<CreateAnalyticsLogResponse, CreateAnalyticsLogRequest>(url, data);
    } catch (error) {
      console.error('Error creating analytics log:', error);
      return null;
    }
  }

  /**
   * Get user analytics logs
   * @param params User ID and optional limit
   * @returns Promise<UserLogsResponse | null>
   */
  async getUserLogs(params: GetUserLogsRequest): Promise<UserLogsResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      if (params.limit) queryParams.append('limit', params.limit.toString());
      
      const url = `${BASE_URL_SERVER}/api/analytics/users/${params.userId}/logs${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await this.tryGet<UserLogsResponse>(url);
    } catch (error) {
      console.error('Error fetching user logs:', error);
      return null;
    }
  }

  /**
   * Get task analytics logs
   * @param params Task ID
   * @returns Promise<TaskLogsResponse | null>
   */
  async getTaskLogs(params: GetTaskLogsRequest): Promise<TaskLogsResponse | null> {
    try {
      const url = `${BASE_URL_SERVER}/api/analytics/tasks/${params.taskId}/logs`;
      return await this.tryGet<TaskLogsResponse>(url);
    } catch (error) {
      console.error('Error fetching task logs:', error);
      return null;
    }
  }

  /**
   * Get user productivity stats
   * @param params User ID
   * @returns Promise<UserStatsResponse | null>
   */
  async getUserStats(params: GetUserStatsRequest): Promise<UserStatsResponse | null> {
    try {
      const url = `${BASE_URL_SERVER}/api/analytics/users/${params.userId}/stats`;
      return await this.tryGet<UserStatsResponse>(url);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return null;
    }
  }

  /**
   * Get top productive tasks for user
   * @param params User ID and optional limit
   * @returns Promise<TopTasksResponse | null>
   */
  async getTopProductiveTasks(params: GetTopTasksRequest): Promise<TopTasksResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      if (params.limit) queryParams.append('limit', params.limit.toString());
      
      const url = `${BASE_URL_SERVER}/api/analytics/users/${params.userId}/top-tasks${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await this.tryGet<TopTasksResponse>(url);
    } catch (error) {
      console.error('Error fetching top productive tasks:', error);
      return null;
    }
  }

  // ==================== CONVENIENCE METHODS ====================

  /**
   * Get tasks for today
   * @param userId Optional user filter
   * @returns Promise<DayTasksResponse | null>
   */
  async getTodayTasks(userId?: string): Promise<DayTasksResponse | null> {
    const today = new Date().toISOString().split('T')[0];
    return await this.getDayTasks({ date: today, userId });
  }

  /**
   * Get tasks for current week
   * @param userId Optional user filter
   * @returns Promise<WeekTasksResponse | null>
   */
  async getCurrentWeekTasks(userId?: string): Promise<WeekTasksResponse | null> {
    const today = new Date();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startDate = startOfWeek.toISOString().split('T')[0];
    return await this.getWeekTasks({ start: startDate, userId });
  }

  /**
   * Get tasks for current month
   * @param userId Optional user filter
   * @returns Promise<MonthTasksResponse | null>
   */
  async getCurrentMonthTasks(userId?: string): Promise<MonthTasksResponse | null> {
    const now = new Date();
    return await this.getMonthTasks({ 
      month: now.getMonth() + 1, 
      year: now.getFullYear(), 
      userId 
    });
  }

  /**
   * Check for deadline conflicts today
   * @param userId Optional user filter
   * @returns Promise<CollisionsResponse | null>
   */
  async getTodayCollisions(userId?: string): Promise<CollisionsResponse | null> {
    const today = new Date().toISOString().split('T')[0];
    return await this.getDeadlineCollisions({ date: today, userId });
  }

  /**
   * Get weekly productivity data
   * @param userId Optional user filter
   * @returns Promise<ProductivityResponse | null>
   */
  async getWeeklyProductivity(userId?: string): Promise<ProductivityResponse | null> {
    return await this.getProductivityChart({ range: 'week', userId });
  }

  /**
   * Get monthly productivity data
   * @param userId Optional user filter
   * @returns Promise<ProductivityResponse | null>
   */
  async getMonthlyProductivity(userId?: string): Promise<ProductivityResponse | null> {
    return await this.getProductivityChart({ range: 'month', userId });
  }

  /**
   * Log task completion with analytics
   * @param taskId Task ID
   * @param userId User ID
   * @param estimatedTime Estimated time in minutes
   * @param actualTime Actual time in minutes
   * @param productivityScore Productivity score
   * @returns Promise<CreateAnalyticsLogResponse | null>
   */
  async logTaskCompletion(
    taskId: string,
    userId: string,
    estimatedTime: number,
    actualTime: number,
    productivityScore: number
  ): Promise<CreateAnalyticsLogResponse | null> {
    return await this.createAnalyticsLog({
      userId,
      taskId,
      completedAt: new Date().toISOString(),
      estimatedTime,
      actualTime,
      productivityScore,
    });
  }
}

export const analyticsApi: AnalyticsApi = new AnalyticsApi();