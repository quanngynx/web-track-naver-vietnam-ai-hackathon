import { z } from 'zod';

export const CreateUserSchema = z.object({
  email: z.email('Invalid email format'),
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  isActive: z.boolean().optional().default(true),
  avatar: z.url('Invalid avatar URL').optional(),
  metadata: z.record(z.any(), z.any()).optional(),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;
