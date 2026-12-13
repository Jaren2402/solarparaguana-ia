import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path, { dirname } from 'path';
import os from 'os';
import cors from 'cors';
import helmet from 'helmet';
import fileUpload from 'express-fileupload';
import { fileURLToPath } from 'url';
import solarRoutes from '../api/solar/solar.routes.js';
import authRoutes from '../api/auth/auth.routes.js';
import createTelegramRouter, { startTelegramPolling } from '../microservices/solar_mcp.service.js';
import { optionalAuth } from '../middlewares/auth.js';
import { connectMongo } from '../databases/mongodb.js';
import { crearFallbackFrontend } from '../middlewares/notFound.js';
import { errorHandler } from '../middlewares/errorHandler.js';
import { createRateLimiter } from '../middlewares/rateLimiter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DEFAULT_PORT = 18504;

class WebServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.allowedOrigins = this.resolveAllowedOrigins();
        this.io = new SocketIOServer(this.server, {
            cors: { origin: this.allowedOrigins, credentials: true },
            path: '/socket.io'
        });

        this.app.set('io', this.io);
        this.app.set('trust proxy', 1);

        this.database();
        this.middlewares();
        this.routes();
        this.publics();
    }

    database() {
        connectMongo();
    }

    middlewares() {
        this.app.use(helmet({ contentSecurityPolicy: false }));
        this.app.use(this.buildCors());
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
        this.app.use(fileUpload({
            useTempFiles: true,
            tempFileDir: path.join(os.tmpdir(), 'prj04-solar-paraguana'),
            createParentPath: true
        }));
        this.app.use(createRateLimiter());
    }

    resolveAllowedOrigins() {
        const raw = process.env.CORS_ORIGIN?.trim();
        return raw
            ? raw.split(',').map((o) => o.trim()).filter(Boolean)
            : ['http://localhost:4200', 'http://localhost:18504', 'http://127.0.0.1:4200', 'http://127.0.0.1:18504'];
    }

    buildCors() {
        const allowed = this.allowedOrigins || this.resolveAllowedOrigins();
        return cors({
            origin(origin, callback) {
                // Permitir solicitudes sin origen (Postman, curl, server-to-server)
                if (!origin) return callback(null, true);
                if (allowed.includes(origin)) return callback(null, true);
                return callback(new Error('CORS_NOT_ALLOWED'));
            },
            credentials: true
        });
    }

    routes() {
        // Auth opcional: identifica si hay Bearer token, pero no bloquea rutas publicas.
        this.app.use(optionalAuth);
        this.app.use('/api/auth', authRoutes);
        this.app.use('/api', solarRoutes);
        this.app.use('/microservices/telegram', createTelegramRouter());
    }

    publics() {
        const uploadsPath = path.join(__dirname, '../uploads');
        const publicPath = path.join(__dirname, '../public');
        const fallback = crearFallbackFrontend(publicPath);

        this.app.use('/uploads', express.static(uploadsPath));
        this.app.use(express.static(publicPath));
        this.app.get('/', fallback);
        this.app.get('/*path', fallback);

        // Middleware central de errores (debe ir al final)
        this.app.use(errorHandler);
    }

    listen(port = process.env.PORT || DEFAULT_PORT) {
        this.server.listen(port, '0.0.0.0', () => {
            console.log(`[server] Servidor activo en puerto ${port}`);
            startTelegramPolling();
        });
        return this.server;
    }
}

export default WebServer;
