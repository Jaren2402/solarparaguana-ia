import bcrypt from 'bcryptjs';
import { User } from './user.model.js';
import { publicUser } from './user.utils.js';
import { asyncHandler } from '../../helpers/async-handler.js';
import { HttpError } from '../../helpers/http-error.js';

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({ status: true }).select('-passwordHash').sort({ createdAt: -1 });
  res.json(users);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, status: true }).select('-passwordHash');
  if (!user) throw new HttpError(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
  res.json(user);
});

export const createUser = asyncHandler(async (req, res) => {
  const { password, ...data } = req.body;
  const exists = await User.findOne({
    $or: [{ email: data.email }, { documentId: data.documentId }],
  });
  if (exists) throw new HttpError(409, 'El correo o la cédula ya están registrados', 'USER_EXISTS');

  const user = await User.create({
    ...data,
    passwordHash: await bcrypt.hash(password, 10),
  });

  res.status(201).json(publicUser(user));
});

export const updateUser = asyncHandler(async (req, res) => {
  const { password, ...data } = req.body;
  if (password) data.passwordHash = await bcrypt.hash(password, 10);

  const user = await User.findOneAndUpdate(
    { _id: req.params.id, status: true },
    data,
    { new: true, runValidators: true }
  ).select('-passwordHash');

  if (!user) throw new HttpError(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
  res.json(user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, status: true },
    { status: false },
    { new: true }
  );
  if (!user) throw new HttpError(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
  res.json({ message: 'Usuario desactivado', id: user._id });
});
