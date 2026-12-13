import { Server } from 'socket.io';
import { env } from '../config/env.js';

export const registerSockets = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(',').map((value) => value.trim()),
    },
  });

  io.on('connection', (socket) => {
    console.log('[socket] conectado', socket.id);
    socket.on('disconnect', () => console.log('[socket] desconectado', socket.id));
  });

  return io;
};
