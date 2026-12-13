import { z } from 'zod';

export const uploadedFileSchema = z.object({
  name: z.string().trim().min(1),
  mimetype: z.string().trim().min(1),
  size: z.number().int().positive(),
});

export const validateFile = (schema = uploadedFileSchema) => (req, res, next) => {
  const raw = req.files?.file ?? req.files?.image ?? Object.values(req.files ?? {})[0];
  const file = Array.isArray(raw) ? raw[0] : raw;
  const parsed = schema.safeParse(file);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'file',
      message: issue.message,
    }));
    return res.status(400).json({
      message: 'Archivo requerido o inválido.',
      code: 'VALIDATION_ERROR',
      issues,
    });
  }

  req.uploadedFile = file;
  return next();
};
