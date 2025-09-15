export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: "pending" | "in-progress" | "completed" | "cancelled";
  deadline: string; // ISO 8601 format
  estimatedTime?: number; // in minutes
  userId: string;
}
