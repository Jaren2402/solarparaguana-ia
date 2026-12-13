module.exports = {
  apps: [
    {
      name: 'prj07-solar-paraguana-ia',
      cwd: __dirname + '/../../..',
      script: 'backend/app.js',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      autorestart: true,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 18507,
      },
    },
  ],
};
