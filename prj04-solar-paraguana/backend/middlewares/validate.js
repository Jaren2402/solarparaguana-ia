import { z } from 'zod';

export function validateBody(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body ?? {});
        if (!result.success) {
            const details = result.error.issues.map((issue) => ({
                field: issue.path.join('.') || 'body',
                message: issue.message
            }));
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Los datos enviados no son validos.',
                    suggestion: 'Revise los campos indicados y vuelva a intentar.',
                    details,
                    traceId: `tr_${Date.now()}`
                }
            });
        }
        req.body = result.data;
        next();
    };
}

export function validateQuery(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.query ?? {});
        if (!result.success) {
            const details = result.error.issues.map((issue) => ({
                field: issue.path.join('.') || 'query',
                message: issue.message
            }));
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Los parametros de consulta no son validos.',
                    suggestion: 'Revise los filtros indicados y vuelva a intentar.',
                    details,
                    traceId: `tr_${Date.now()}`
                }
            });
        }
        // Express 5 expone req.query como getter sin setter: sombreamos la propiedad.
        Object.defineProperty(req, 'query', {
            value: result.data,
            configurable: true,
            enumerable: true
        });
        next();
    };
}
