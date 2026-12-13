import path from 'node:path';
import { env } from '../../config/env.js';

export const uploadDir = path.resolve(env.UPLOAD_DIR);

export const fileUrl = (file) => `/uploads/${file.filename}`;
