import { z } from 'zod';

export const createProjectSchema = z.object({
  sectionId: z.string().length(24),
  number: z.number().int().min(1).max(8),
  title: z.string().min(3).max(160),
  description: z.string().max(2000).optional().default(''),
  objective: z.string().max(1000).optional().default(''),
  dueDate: z.coerce.date().optional(),
  weight: z.number().min(0).max(100).optional().default(20),
  projectState: z.enum(['draft', 'active', 'closed']).optional().default('active'),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.boolean().optional(),
});
