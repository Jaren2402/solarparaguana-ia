/**
 * PM2 · Solar Paraguaná IA · puerto 18507
 * Copiar a ecosystem.config.cjs si se necesita una configuración local.
 * Uso: pm2 start ecosystem.config.cjs --env production && pm2 save
 */
module.exports = {
  apps: [
    {
      name: 'prj07-solar-paraguana-ia',
      cwd: __dirname,
      script: 'app.js',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      autorestart: true,
      max_memory_restart: '500M',
      env: { NODE_ENV: 'development', PORT: 18507 },
      env_production: { NODE_ENV: 'production', PORT: 18507 },
    },
  ],
};
