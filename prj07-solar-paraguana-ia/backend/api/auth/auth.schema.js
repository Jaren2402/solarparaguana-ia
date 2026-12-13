import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  documentId: z.string().min(6).max(20),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});
