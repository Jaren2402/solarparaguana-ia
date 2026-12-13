import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

const decode = (token) => jwt.verify(token, env.JWT_SECRET);

export const optionalJwt = (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    req.user = decode(token);
  } catch {
    // Token invalido/expirado: las rutas publicas siguen; las protegidas responden 401.
  }

  return next();
};

export const validateJwt = (req, res, next) => {
  if (req.user) return next();

  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Token requerido', code: 'TOKEN_REQUIRED' });
  }

  try {
    req.user = decode(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Token invalido', code: 'TOKEN_INVALID' });
  }
};
