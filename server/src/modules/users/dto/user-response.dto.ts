import { z } from 'zod';

export const UserResponseSchema = z.object({
  _id: z.string(),
  email: z.email(),
  name: z.string(),
  isActive: z.boolean(),
  avatar: z.url().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserResponseDto = z.infer<typeof UserResponseSchema>;
