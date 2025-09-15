export interface TaskResponseDto {
  _id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  deadline: string; // ISO 8601 format
  estimatedTime?: number;
  actualTime?: number;
  userId: string;
  createdAt: string; // ISO 8601 format
  updatedAt: string; // ISO 8601 format
}
