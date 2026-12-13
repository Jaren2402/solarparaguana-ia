import fs from 'node:fs';
import multer from 'multer';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { validateJwt } from '../../middlewares/validate-jwt.js';
import { listUploads, uploadFile } from './upload.controller.js';
import { uploadDir } from './upload.utils.js';

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
});

export const uploadRouter = Router();

uploadRouter.use(validateJwt);
uploadRouter.get('/', listUploads);
uploadRouter.post('/', upload.single('file'), uploadFile);
