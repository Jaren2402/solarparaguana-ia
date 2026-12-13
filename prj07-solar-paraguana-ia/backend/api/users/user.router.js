import { Router } from 'express';
import { createUser, deleteUser, getUser, listUsers, updateUser } from './user.controller.js';
import { createUserSchema, updateUserSchema } from './user.schema.js';
import { validateFields } from '../../middlewares/validate-fields.js';
import { validateJwt } from '../../middlewares/validate-jwt.js';
import { validateRoles } from '../../middlewares/validate-roles.js';

export const userRouter = Router();

userRouter.use(validateJwt);
userRouter.get('/', validateRoles('admin', 'technician'), listUsers);
userRouter.get('/:id', validateRoles('admin', 'technician'), getUser);
userRouter.post('/', validateRoles('admin'), validateFields(createUserSchema), createUser);
userRouter.put('/:id', validateRoles('admin'), validateFields(updateUserSchema), updateUser);
userRouter.delete('/:id', validateRoles('admin'), deleteUser);
