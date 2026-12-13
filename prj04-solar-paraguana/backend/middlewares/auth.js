import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../api/auth/user.model.js';

function getSecret() {
    return process.env.JWT_SECRET?.trim() || '';
}

export function signToken(user) {
    const secret = getSecret();
    if (!secret) {
        const err = new Error('JWT_SECRET no configurado');
        err.status = 500;
        err.code = 'AUTH_CONFIG_ERROR';
        throw err;
    }
    return jwt.sign(
        { sub: user._id.toString(), role: user.role, email: user.email },
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d' }
    );
}

export async function optionalAuth(req, _res, next) {
    try {
        const header = req.get('authorization') || '';
        const [type, token] = header.split(' ');
        if (type !== 'Bearer' || !token) return next();

        const secret = getSecret();
        if (!secret) return next();

        const payload = jwt.verify(token, secret);
        if (mongoose.connection.readyState !== 1) return next();
        const user = await User.findById(payload.sub).lean();
        if (!user || user.status === false) return next();

        req.user = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            rol: user.role, // compatibilidad con codigo existente
            name: user.name
        };
        return next();
    } catch (_error) {
        // Token invalido/expirado: no bloquea rutas publicas, solo no autentica.
        return next();
    }
}

export function requireAuth(req, res, next) {
    // Si optionalAuth ya autentico, continuar.
    if (req.user?.id) return next();

    const header = req.get('authorization') || '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
        return res.status(401).json({
            error: {
                code: 'AUTH_REQUIRED',
                message: 'Se requiere autenticacion.',
                suggestion: 'Inicie sesion y envie el token en Authorization: Bearer <token>.'
            }
        });
    }

    const secret = getSecret();
    if (!secret) {
        return res.status(500).json({
            error: {
                code: 'AUTH_CONFIG_ERROR',
                message: 'La autenticacion no esta configurada en el servidor.',
                suggestion: 'Configure JWT_SECRET en el entorno.'
            }
        });
    }

    try {
        const payload = jwt.verify(token, secret);
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({ error: { code: 'DB_NOT_CONNECTED', message: 'La base de datos no esta disponible.', suggestion: 'Configure MONGO_URI e intente de nuevo.' } });
        }
        return User.findById(payload.sub).lean().then((user) => {
            if (!user || user.status === false) {
                return res.status(401).json({
                    error: {
                        code: 'AUTH_INVALID',
                        message: 'Token invalido o usuario inactivo.',
                        suggestion: 'Inicie sesion nuevamente.'
                    }
                });
            }
            req.user = {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
                rol: user.role,
                name: user.name
            };
            return next();
        }).catch(() => {
            return res.status(401).json({
                error: {
                    code: 'AUTH_INVALID',
                    message: 'No se pudo validar la sesion.',
                    suggestion: 'Inicie sesion nuevamente.'
                }
            });
        });
    } catch (_error) {
        return res.status(401).json({
            error: {
                code: 'AUTH_INVALID',
                message: 'Token invalido o expirado.',
                suggestion: 'Inicie sesion nuevamente.'
            }
        });
    }
}

export function requireRole(...roles) {
    return (req, res, next) => {
        const role = req.user?.role || req.user?.rol;
        if (!role || !roles.includes(role)) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'No tiene permisos para esta accion.',
                    suggestion: 'Use una cuenta con el rol adecuado.'
                }
            });
        }
        return next();
    };
}
