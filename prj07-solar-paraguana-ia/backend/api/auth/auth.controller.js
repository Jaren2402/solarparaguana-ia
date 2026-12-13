import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../users/user.model.js';
import { publicUser } from '../users/user.utils.js';
import { generateJwt } from '../../helpers/generate-jwt.js';
import { asyncHandler } from '../../helpers/async-handler.js';
import { HttpError } from '../../helpers/http-error.js';
import { tokenPayload } from './auth.utils.js';

const requireDb = (res) => {
  if (mongoose.connection.readyState === 1) return true;
  res.status(503).json({
    message: 'La base de datos no esta disponible.',
    code: 'DB_NOT_CONNECTED',
  });
  return false;
};

export const login = asyncHandler(async (req, res) => {
  if (!requireDb(res)) return;
  const { email, password } = req.body;
  const user = await User.findOne({ email, status: true }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Credenciales inválidas', 'INVALID_CREDENTIALS');
  }

  const token = generateJwt(tokenPayload(user));
  res.json({ token, user: publicUser(user) });
});

export const register = asyncHandler(async (req, res) => {
  if (!requireDb(res)) return;
  const { password, ...data } = req.body;
  const exists = await User.findOne({
    $or: [{ email: data.email }, { documentId: data.documentId }],
  });
  if (exists) throw new HttpError(409, 'El correo o la cédula ya están registrados', 'USER_EXISTS');

  const userCount = await User.estimatedDocumentCount();
  const user = await User.create({
    ...data,
    passwordHash: await bcrypt.hash(password, 10),
    role: userCount === 0 ? 'admin' : 'client',
  });

  const token = generateJwt(tokenPayload(user));
  res.status(201).json({ token, user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  if (!requireDb(res)) return;
  const user = await User.findOne({ _id: req.user.id, status: true }).select('-passwordHash');
  if (!user) throw new HttpError(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
  res.json(user);
});
