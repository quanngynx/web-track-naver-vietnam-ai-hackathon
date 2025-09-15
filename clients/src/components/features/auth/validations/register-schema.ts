import { z } from "zod";

export const registerSchema = z
  .object({
    userName: z.string().min(2, "At least 2 characters"),
    email: z.email(),
    password: z.string().min(6, "At least 6 characters"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
