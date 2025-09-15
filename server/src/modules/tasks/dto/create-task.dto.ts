import { z } from 'zod';

export const CreateTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .trim(),
  description: z
    .string()
    .max(1000, 'Description must be less than 1000 characters')
    .trim()
    .optional(),
  status: z
    .enum(['pending', 'in-progress', 'completed'])
    .optional()
    .default('pending'),
  deadline: z
    .string()
    .datetime(
      'Invalid date format. Use ISO 8601 format (e.g., 2024-12-31T23:59:59.000Z)',
    )
    .transform((str) => new Date(str))
    .refine((date) => date > new Date(), {
      message: 'Deadline must be a future date',
    }),
  estimatedTime: z
    .number()
    .int('Estimated time must be an integer')
    .min(0, 'Estimated time must be non-negative')
    .optional(),
  actualTime: z
    .number()
    .int('Actual time must be an integer')
    .min(0, 'Actual time must be non-negative')
    .optional(),
  userId: z.string().min(1, 'User ID is required'),
});

export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;
