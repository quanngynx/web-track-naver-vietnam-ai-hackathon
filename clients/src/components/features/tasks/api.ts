import { BaseApi } from "../../../common/lib/axios";
import { BASE_URL_SERVER } from "../../../common/venv";
import type { 
  GetTasksRequest, 
  CreateTaskRequest, 
  UpdateTaskRequest
} from "../../../types/requests/tasks";
import type { 
  TaskListResponse, 
  TaskResponse, 
  TaskStatsResponse, 
  DeleteTaskResponse 
} from "../../../types/responses/tasks";

class TaskApi extends BaseApi {
  /**
   * Get all tasks with pagination and filtering
   * @param params Query parameters for filtering and pagination
   * @returns Promise<TaskListResponse | null>
   */
  async getTasks(params: GetTasksRequest = {}): Promise<TaskListResponse | null> {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.status) queryParams.append('status', params.status);
      if (params.search) queryParams.append('search', params.search);
      
      const url = `${BASE_URL_SERVER}/api/tasks${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await this.tryGet<TaskListResponse>(url);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return null;
    }
  }

  /**
   * Create a new task
   * @param data Task creation data
   * @returns Promise<TaskResponse | null>
   */
  async createTask(data: CreateTaskRequest): Promise<TaskResponse | null> {
    try {
      return await this.tryPost<TaskResponse, CreateTaskRequest>(`${BASE_URL_SERVER}/api/tasks`, data);
    } catch (error) {
      console.error('Error creating task:', error);
      return null;
    }
  }

  /**
   * Get a specific task by ID
   * @param taskId The task ID
   * @returns Promise<TaskResponse | null>
   */
  async getTaskById(taskId: string): Promise<TaskResponse | null> {
    try {
      return await this.tryGet<TaskResponse>(`${BASE_URL_SERVER}/api/tasks/${taskId}`);
    } catch (error) {
      console.error('Error fetching task by ID:', error);
      return null;
    }
  }

  /**
   * Update a task
   * @param taskId The task ID
   * @param data Task update data
   * @returns Promise<TaskResponse | null>
   */
  async updateTask(taskId: string, data: UpdateTaskRequest): Promise<TaskResponse | null> {
    try {
      return await this.tryPatch<TaskResponse, UpdateTaskRequest>(`${BASE_URL_SERVER}/api/tasks/${taskId}`, data);
    } catch (error) {
      console.error('Error updating task:', error);
      return null;
    }
  }

  /**
   * Delete a task
   * @param taskId The task ID
   * @returns Promise<DeleteTaskResponse | null>
   */
  async deleteTask(taskId: string): Promise<DeleteTaskResponse | null> {
    try {
      return await this.tryDelete<DeleteTaskResponse>(`${BASE_URL_SERVER}/api/tasks/${taskId}`);
    } catch (error) {
      console.error('Error deleting task:', error);
      return null;
    }
  }

  /**
   * Get task statistics
   * @param userId Optional user ID filter
   * @returns Promise<TaskStatsResponse | null>
   */
  async getTaskStats(userId?: string): Promise<TaskStatsResponse | null> {
    try {
      const url = userId ? `${BASE_URL_SERVER}/api/tasks/stats?userId=${userId}` : `${BASE_URL_SERVER}/api/tasks/stats`;
      return await this.tryGet<TaskStatsResponse>(url);
    } catch (error) {
      console.error('Error fetching task stats:', error);
      return null;
    }
  }

  /**
   * Get tasks by status
   * @param status Task status filter
   * @param params Additional query parameters
   * @returns Promise<TaskListResponse | null>
   */
  async getTasksByStatus(
    status: "pending" | "in-progress" | "completed" | "cancelled",
    params: Omit<GetTasksRequest, 'status'> = {}
  ): Promise<TaskListResponse | null> {
    try {
      return await this.getTasks({ ...params, status });
    } catch (error) {
      console.error('Error fetching tasks by status:', error);
      return null;
    }
  }

  /**
   * Search tasks by title
   * @param searchTerm Search term
   * @param params Additional query parameters
   * @returns Promise<TaskListResponse | null>
   */
  async searchTasks(
    searchTerm: string,
    params: Omit<GetTasksRequest, 'search'> = {}
  ): Promise<TaskListResponse | null> {
    try {
      return await this.getTasks({ ...params, search: searchTerm });
    } catch (error) {
      console.error('Error searching tasks:', error);
      return null;
    }
  }

  /**
   * Update task status
   * @param taskId The task ID
   * @param status New status
   * @returns Promise<TaskResponse | null>
   */
  async updateTaskStatus(
    taskId: string,
    status: "pending" | "in-progress" | "completed" | "cancelled"
  ): Promise<TaskResponse | null> {
    try {
      return await this.updateTask(taskId, { status });
    } catch (error) {
      console.error('Error updating task status:', error);
      return null;
    }
  }

  /**
   * Mark task as completed
   * @param taskId The task ID
   * @param actualTime Optional actual time spent
   * @returns Promise<TaskResponse | null>
   */
  async completeTask(taskId: string, actualTime?: number): Promise<TaskResponse | null> {
    try {
      const updateData: UpdateTaskRequest = { status: "completed" };
      if (actualTime !== undefined) {
        updateData.actualTime = actualTime;
      }
      return await this.updateTask(taskId, updateData);
    } catch (error) {
      console.error('Error completing task:', error);
      return null;
    }
  }

  /**
   * Get tasks with pagination
   * @param page Page number
   * @param limit Items per page
   * @param filters Additional filters
   * @returns Promise<TaskListResponse | null>
   */
  async getTasksPaginated(
    page: number = 1,
    limit: number = 10,
    filters: Omit<GetTasksRequest, 'page' | 'limit'> = {}
  ): Promise<TaskListResponse | null> {
    try {
      return await this.getTasks({ ...filters, page, limit });
    } catch (error) {
      console.error('Error fetching paginated tasks:', error);
      return null;
    }
  }
}

export const taskApi: TaskApi = new TaskApi();