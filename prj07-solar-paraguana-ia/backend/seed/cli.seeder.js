import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../databases/mongoDb/connection.js';
import { seedInventory } from './inventory.seeder.js';

await connectDatabase();

try {
  const summary = await seedInventory({ disconnect: false });
  console.log('[seed] inventario cargado');
  console.log(`  Equipos procesados: ${summary.processed}`);
  console.log(`  Nuevos: ${summary.inserted} | Actualizados: ${summary.modified}`);
  console.log(`  Coro: ${summary.byWarehouse.Coro} | Punto Fijo: ${summary.byWarehouse['Punto Fijo']}`);
} finally {
  await mongoose.disconnect();
}
