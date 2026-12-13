import { rateLimit } from 'express-rate-limit';
import { responderErrorLegible } from '../helpers/respuestas.js';

export function createRateLimiter() {
    const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
    const max = Number(process.env.RATE_LIMIT_MAX || 200);

    return rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            return responderErrorLegible(
                res,
                429,
                'LIMITE_DE_SOLICITUDES',
                'Se excedio el limite de solicitudes permitidas.',
                'Espere un momento e intente nuevamente.'
            );
        }
    });
}
