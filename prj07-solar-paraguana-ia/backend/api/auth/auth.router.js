import { Router } from 'express';
import { login, me, register } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.schema.js';
import { validateFields } from '../../middlewares/validate-fields.js';
import { validateJwt } from '../../middlewares/validate-jwt.js';

export const authRouter = Router();

authRouter.post('/login', validateFields(loginSchema), login);
authRouter.post('/register', validateFields(registerSchema), register);
authRouter.get('/me', validateJwt, me);
