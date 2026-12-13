import { z } from 'zod';

export const createUserSchema = z.object({
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  documentId: z.string().min(6).max(20),
  email: z.string().email(),
  password: z.string().min(8).max(72),
  role: z.enum(['admin', 'technician', 'client']).optional(),
  sectionId: z.string().length(24).optional(),
  phone: z.string().max(30).optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(2).max(80).optional(),
  lastName: z.string().min(2).max(80).optional(),
  documentId: z.string().min(6).max(20).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).max(72).optional(),
  role: z.enum(['admin', 'technician', 'client']).optional(),
  sectionId: z.string().length(24).optional(),
  phone: z.string().max(30).optional(),
  status: z.boolean().optional(),
});
