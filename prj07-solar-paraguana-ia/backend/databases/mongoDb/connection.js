import mongoose from 'mongoose';
import { env } from '../../config/env.js';

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGO_URI, { dbName: 'db_prj07_solar_paraguana' });
  console.log('[db] db_prj07_solar_paraguana conectado');
};
