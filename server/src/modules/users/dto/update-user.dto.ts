import { z } from 'zod';

export const UpdateUserSchema = z
  .object({
    email: z.email('Invalid email format').optional(),
    name: z
      .string()
      .min(1, 'Name is required')
      .max(100, 'Name must be less than 100 characters')
      .optional(),
    isActive: z.boolean().optional(),
    avatar: z.url('Invalid avatar URL').optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .partial();

export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;
