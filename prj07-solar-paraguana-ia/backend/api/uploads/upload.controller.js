import fs from 'node:fs';
import { asyncHandler } from '../../helpers/async-handler.js';
import { HttpError } from '../../helpers/http-error.js';
import { fileUrl, uploadDir } from './upload.utils.js';

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Archivo requerido', 'FILE_REQUIRED');

  res.status(201).json({
    originalName: req.file.originalname,
    filename: req.file.filename,
    size: req.file.size,
    url: fileUrl(req.file),
  });
});

export const listUploads = asyncHandler(async (_req, res) => {
  const files = fs.existsSync(uploadDir)
    ? fs.readdirSync(uploadDir).filter((file) => file !== '.keep')
    : [];

  res.json(files.map((filename) => ({ filename, url: `/uploads/${filename}` })));
});
