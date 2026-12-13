import fs from 'node:fs';
import { Router } from 'express';
import { validateJwt } from '../../middlewares/validate-jwt.js';
import { validateFile } from '../../middlewares/validate-file.js';
import { listUploads, uploadFile } from './upload.controller.js';
import { uploadDir } from './upload.utils.js';

fs.mkdirSync(uploadDir, { recursive: true });

export const uploadRouter = Router();

uploadRouter.use(validateJwt);
uploadRouter.get('/', listUploads);
uploadRouter.post('/', validateFile(), uploadFile);
