import { Router } from 'express';
import { authRouter } from './auth/auth.router.js';
import { healthRouter } from './health/health.router.js';
import { projectRouter } from './projects/project.router.js';
import { uploadRouter } from './uploads/upload.router.js';
import { userRouter } from './users/user.router.js';
import solarRouter from './solar/solar.routes.js';
import { optionalJwt } from '../middlewares/validate-jwt.js';

export const apiRouter = Router();

apiRouter.use(optionalJwt);

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/projects', projectRouter);
apiRouter.use('/uploads', uploadRouter);
apiRouter.use('/', solarRouter);
