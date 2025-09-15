import { z } from 'zod';

export const UserParamsSchema = z.object({
  id: z
    .string()
    .min(1, 'User ID is required')
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId format'),
});

export type UserParamsDto = z.infer<typeof UserParamsSchema>;
