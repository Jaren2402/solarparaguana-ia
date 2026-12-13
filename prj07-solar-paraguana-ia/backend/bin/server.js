import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import { env } from '../config/env.js';
import { connectDatabase } from '../databases/mongoDb/connection.js';
import { apiRouter } from '../api/index.js';
import { registerSockets } from '../microservices/socket.js';
import createTelegramRouter, { startTelegramPolling } from '../microservices/solar-mcp.service.js';
import { apiRateLimiter } from '../middlewares/rate-limit.js';
import { errorHandler, notFound } from '../middlewares/error.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class Server {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
  }

  async listen() {
    await connectDatabase();

    this.app.set('trust proxy', 1);
    this.app.use(helmet());
    this.app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((value) => value.trim()) }));
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    this.app.use(fileUpload({
      useTempFiles: true,
      tempFileDir: path.join(os.tmpdir(), 'prj07-solar-paraguana-ia'),
      createParentPath: true,
    }));

    this.app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
    this.app.use(express.static(path.join(__dirname, '..', 'public')));
    this.app.use('/microservices/telegram', createTelegramRouter());
    this.app.use('/api', apiRateLimiter, apiRouter);

    const indexHtml = path.join(__dirname, '..', 'public', 'index.html');
    if (fs.existsSync(indexHtml)) {
      this.app.get('/*path', (_req, res) => res.sendFile(indexHtml));
    }

    this.app.use(notFound);
    this.app.use(errorHandler);

    registerSockets(this.server);

    this.server.listen(env.PORT, () => {
      console.log(`[prj07-solar-paraguana-ia] http://localhost:${env.PORT}`);
      startTelegramPolling();
    });
  }
}
