import mongoose from 'mongoose';

export const health = (_req, res) => {
  res.json({
    status: 'ok',
    service: 'prj07-solar-paraguana-ia',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};
