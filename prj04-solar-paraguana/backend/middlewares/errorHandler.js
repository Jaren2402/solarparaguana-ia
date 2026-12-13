import { responderErrorLegible } from '../helpers/respuestas.js';

/**
 * Middleware central de errores.
 * Captura errores no manejados por controladores y responde en formato legible.
 */
export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    // CORS bloqueado
    if (err && err.message === 'CORS_NOT_ALLOWED') {
        return responderErrorLegible(
            res,
            403,
            'CORS_NO_PERMITIDO',
            'El origen de la solicitud no esta permitido.',
            'Use la aplicacion web autorizada o configure CORS_ORIGIN en el servidor.'
        );
    }

    // JSON malformado
    if (err instanceof SyntaxError && 'body' in err) {
        return responderErrorLegible(
            res,
            400,
            'JSON_INVALIDO',
            'El cuerpo de la solicitud no tiene un JSON valido.',
            'Revise la sintaxis del JSON enviado.'
        );
    }

    // Payload grande
    if (err?.type === 'entity.too.large' || err?.status === 413) {
        return responderErrorLegible(
            res,
            413,
            'PAYLOAD_DEMASIADO_GRANDE',
            'La solicitud supera el tamano maximo permitido.',
            'Reduzca el tamano del archivo o del cuerpo enviado.'
        );
    }

    // Errores de dominio con forma conocida (SolarError u otros)
    if (err?.status && err?.code && err?.message) {
        return responderErrorLegible(res, err.status, err.code, err.message, err.suggestion ?? 'Revise los datos enviados.', err.details ?? []);
    }

    console.error('[error]', err);
    return responderErrorLegible(
        res,
        500,
        'ERROR_INTERNO',
        'Ocurrio un error inesperado en el servidor.',
        'Intente nuevamente. Si el problema continua, contacte al administrador.',
        [{ message: err?.message ?? 'Error desconocido' }]
    );
}
