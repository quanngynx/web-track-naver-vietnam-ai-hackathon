import { z } from 'zod';

export const RegisterSchema = z.object({
  userName: z.string().min(2).max(50),
  email: z.email(),
  password: z.string().min(6).max(128),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(6).max(128),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const LogoutSchema = z.object({
  userId: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type LogoutDto = z.infer<typeof LogoutSchema>;

export const RefreshSchema = z.object({
  userId: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type RefreshDto = z.infer<typeof RefreshSchema>;
