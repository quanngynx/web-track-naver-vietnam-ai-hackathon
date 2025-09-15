import { z } from 'zod';
import { TaskResponseDto } from './task-response.dto';

export const TaskQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1))
    .refine((val) => val > 0, 'Page must be a positive number'),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10))
    .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
  status: z.enum(['pending', 'in-progress', 'completed']).optional(),
  search: z
    .string()
    .min(1, 'Search term must not be empty')
    .max(100, 'Search term must be less than 100 characters')
    .optional(),
  userId: z.string().min(1, 'User ID is required').optional(),
});

export type TaskQueryDto = z.infer<typeof TaskQuerySchema>;

export interface TaskListResponseDto {
  tasks: TaskResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
