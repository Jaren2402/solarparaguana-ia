import 'dotenv/config';
import { Server } from './bin/server.js';

const server = new Server();

server.listen().catch((error) => {
  console.error('[fatal] No se pudo arrancar:', error.message);
  process.exit(1);
});
