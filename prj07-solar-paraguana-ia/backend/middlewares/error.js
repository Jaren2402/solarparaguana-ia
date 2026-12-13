import { ZodError } from 'zod';

export const notFound = (req, res) => {
  res.status(404).json({
    message: 'Recurso no encontrado',
    code: 'NOT_FOUND',
    path: req.originalUrl,
  });
};

export const errorHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Datos inválidos',
      code: 'VALIDATION_ERROR',
      issues: error.flatten().fieldErrors,
    });
  }

  if (error?.name === 'MulterError') {
    return res.status(400).json({
      message: 'Archivo inválido o demasiado grande',
      code: error.code,
    });
  }

  const status = error.status ?? 500;
  const code = error.code ?? 'INTERNAL_ERROR';

  if (status >= 500) console.error('[error]', error);

  res.status(status).json({
    message: status >= 500 ? 'Error interno controlado' : error.message,
    code,
  });
};
