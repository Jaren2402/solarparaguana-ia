import 'dotenv/config';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import Inventory, { WAREHOUSES } from '../api/solar/inventory.model.js';

const __filename = fileURLToPath(import.meta.url);

const PRICE = (amount) => ({ amount, currency: 'USD' });
const CAPACITY = (value, unit) => ({ value, unit });
const STOCK = (warehouse, available) => ({ warehouse, available });

/**
 * Catalogo de referencia para Coro y Punto Fijo.
 * Los valores de inversor se expresan en kVA (kW / FP 0.90) para que sean
 * comparables con el requerimiento que calcula calculator.controller.js.
 */
const EQUIPMENT = [
    {
        sku: 'PAN-JINKO-550-CORO',
        category: 'panel',
        brand: 'Jinko Solar',
        model: 'Tiger Neo N-Type 550 W',
        capacity: CAPACITY(550, 'Wp'),
        nominalVoltageV: 41.5,
        price: PRICE(165),
        stock: STOCK('Coro', 120)
    },
    {
        sku: 'PAN-JINKO-550-PFJ',
        category: 'panel',
        brand: 'Jinko Solar',
        model: 'Tiger Neo N-Type 550 W',
        capacity: CAPACITY(550, 'Wp'),
        nominalVoltageV: 41.5,
        price: PRICE(168),
        stock: STOCK('Punto Fijo', 86)
    },
    {
        sku: 'INV-MUST-3KW-CORO',
        category: 'inverter',
        brand: 'Must',
        model: 'PV18-3024 3 kW senoidal pura',
        capacity: CAPACITY(3.3, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(340),
        stock: STOCK('Coro', 18)
    },
    {
        sku: 'INV-MUST-3KW-PFJ',
        category: 'inverter',
        brand: 'Must',
        model: 'PV18-3024 3 kW senoidal pura',
        capacity: CAPACITY(3.3, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(348),
        stock: STOCK('Punto Fijo', 11)
    },
    {
        sku: 'INV-GROWATT-3KW-CORO',
        category: 'inverter',
        brand: 'Growatt',
        model: 'SPF 3000 TL 3 kW senoidal pura',
        capacity: CAPACITY(3.3, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(395),
        stock: STOCK('Coro', 9)
    },
    {
        sku: 'INV-MUST-5KW-CORO',
        category: 'inverter',
        brand: 'Must',
        model: 'PV18-5048 5 kW senoidal pura',
        capacity: CAPACITY(5.6, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(520),
        stock: STOCK('Coro', 14)
    },
    {
        sku: 'INV-MUST-5KW-PFJ',
        category: 'inverter',
        brand: 'Must',
        model: 'PV18-5048 5 kW senoidal pura',
        capacity: CAPACITY(5.6, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(535),
        stock: STOCK('Punto Fijo', 7)
    },
    {
        sku: 'INV-GROWATT-5KW-CORO',
        category: 'inverter',
        brand: 'Growatt',
        model: 'SPF 5000 ES 5 kW senoidal pura',
        capacity: CAPACITY(5.6, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(610),
        stock: STOCK('Coro', 6)
    },
    {
        sku: 'INV-GROWATT-5KW-PFJ',
        category: 'inverter',
        brand: 'Growatt',
        model: 'SPF 5000 ES 5 kW senoidal pura',
        capacity: CAPACITY(5.6, 'kVA'),
        nominalVoltageV: 48,
        price: PRICE(625),
        stock: STOCK('Punto Fijo', 5)
    },
    {
        sku: 'BAT-FELICITY-48V100-CORO',
        category: 'battery',
        brand: 'Felicity',
        model: 'Lithium LiFePO4 48 V 100 Ah con BMS',
        capacity: CAPACITY(100, 'Ah'),
        nominalVoltageV: 48,
        price: PRICE(980),
        stock: STOCK('Coro', 40)
    },
    {
        sku: 'BAT-FELICITY-48V100-PFJ',
        category: 'battery',
        brand: 'Felicity',
        model: 'Lithium LiFePO4 48 V 100 Ah con BMS',
        capacity: CAPACITY(100, 'Ah'),
        nominalVoltageV: 48,
        price: PRICE(995),
        stock: STOCK('Punto Fijo', 25)
    },
    {
        sku: 'BAT-FELICITY-48V200-CORO',
        category: 'battery',
        brand: 'Felicity',
        model: 'Lithium LiFePO4 48 V 200 Ah con BMS',
        capacity: CAPACITY(200, 'Ah'),
        nominalVoltageV: 48,
        price: PRICE(1750),
        stock: STOCK('Coro', 12)
    },
    {
        sku: 'BAT-GEL-12V200-CORO',
        category: 'battery',
        brand: 'Volt',
        model: 'Gel 12 V 200 Ah',
        capacity: CAPACITY(200, 'Ah'),
        nominalVoltageV: 12,
        price: PRICE(210),
        stock: STOCK('Coro', 60)
    },
    {
        sku: 'ACC-MPPT60-CORO',
        category: 'accessory',
        brand: 'Epever',
        model: 'Controlador MPPT 60 A',
        capacity: CAPACITY(60, 'unit'),
        price: PRICE(180),
        stock: STOCK('Coro', 20)
    },
    {
        sku: 'ACC-ESTRUCTURA-CORO',
        category: 'accessory',
        brand: 'SolarParaguana',
        model: 'Estructura metalica para 4 paneles',
        capacity: CAPACITY(1, 'unit'),
        price: PRICE(145),
        stock: STOCK('Coro', 30)
    },
    {
        sku: 'ACC-CABLEADO-PFJ',
        category: 'accessory',
        brand: 'SolarParaguana',
        model: 'Kit cableado solar 10 mm2',
        capacity: CAPACITY(1, 'unit'),
        price: PRICE(75),
        stock: STOCK('Punto Fijo', 35)
    }
];

export async function seedInventory({ disconnect = true } = {}) {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/db_prj07_solar_paraguana';
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(uri);
    }

    try {
        const operations = EQUIPMENT.map((item) => ({
            updateOne: {
                filter: { sku: item.sku },
                update: {
                    $set: {
                        ...item,
                        status: item.status ?? true
                    }
                },
                upsert: true
            }
        }));

        const result = await Inventory.bulkWrite(operations);
        const byWarehouse = WAREHOUSES.reduce((acc, warehouse) => {
            acc[warehouse] = EQUIPMENT.filter((item) => item.stock.warehouse === warehouse).length;
            return acc;
        }, {});

        return {
            processed: EQUIPMENT.length,
            inserted: result.upsertedCount ?? 0,
            modified: result.modifiedCount ?? 0,
            byWarehouse
        };
    } finally {
        if (disconnect) {
            await mongoose.disconnect();
        }
    }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
    seedInventory()
        .then((summary) => {
            console.log('Inventario local cargado correctamente.');
            console.log(`  Equipos procesados: ${summary.processed}`);
            console.log(`  Nuevos: ${summary.inserted} | Actualizados: ${summary.modified}`);
            console.log(`  Coro: ${summary.byWarehouse.Coro} | Punto Fijo: ${summary.byWarehouse['Punto Fijo']}`);
        })
        .catch((error) => {
            console.error('No se pudo cargar el inventario local.');
            console.error(error?.message ?? 'Error desconocido.');
            console.error('Verifique MONGO_URI y que MongoDB este disponible.');
            process.exitCode = 1;
        });
}
