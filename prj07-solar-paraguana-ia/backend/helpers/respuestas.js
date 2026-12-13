/**
 * Formato de error del contrato oficial: { message, code }.
 * Se agregan suggestion/details solo cuando aportan contexto.
 */
export function responderErrorLegible(res, status, code, message, suggestion, details = []) {
    const body = { message, code };
    if (suggestion) body.suggestion = suggestion;
    if (details.length) body.details = details;
    return res.status(status).json(body);
}
