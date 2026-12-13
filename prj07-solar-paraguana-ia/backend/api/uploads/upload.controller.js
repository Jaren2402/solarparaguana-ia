import fs from 'node:fs';
import path from 'node:path';
import { asyncHandler } from '../../helpers/async-handler.js';
import { HttpError } from '../../helpers/http-error.js';
import { uploadDir } from './upload.utils.js';

export const uploadFile = asyncHandler(async (req, res) => {
  const file = req.uploadedFile;
  if (!file) throw new HttpError(400, 'Archivo requerido', 'FILE_REQUIRED');

  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${Date.now()}-${safe}`;

  fs.mkdirSync(uploadDir, { recursive: true });
  await file.mv(path.join(uploadDir, filename));

  res.status(201).json({
    originalName: file.name,
    filename,
    size: file.size,
    url: `/uploads/${filename}`,
  });
});

export const listUploads = asyncHandler(async (_req, res) => {
  const files = fs.existsSync(uploadDir)
    ? fs
        .readdirSync(uploadDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== '.keep')
        .map((entry) => entry.name)
    : [];

  res.json(files.map((filename) => ({ filename, url: `/uploads/${filename}` })));
});
