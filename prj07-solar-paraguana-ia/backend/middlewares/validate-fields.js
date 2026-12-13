export const validateFields = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: 'Datos inválidos',
      code: 'VALIDATION_ERROR',
      issues: parsed.error.flatten().fieldErrors,
    });
  }

  req.body = parsed.data;
  next();
};
