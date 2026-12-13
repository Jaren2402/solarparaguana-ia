import { rateLimit } from 'express-rate-limit';

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Demasiadas solicitudes. Intente de nuevo en un minuto.',
    code: 'RATE_LIMITED',
  },
});
