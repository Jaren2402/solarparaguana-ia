import { z } from 'zod';

const equipmentSchema = z.object({
    nombre: z.string().trim().min(1).max(120).optional(),
    name: z.string().trim().min(1).max(120).optional(),
    potenciaW: z.number().positive().max(100000).optional(),
    powerW: z.number().positive().max(100000).optional(),
    cantidad: z.number().int().positive().max(500).optional(),
    quantity: z.number().int().positive().max(500).optional(),
    horasUso: z.number().min(0).max(24).optional(),
    hoursPerDay: z.number().min(0).max(24).optional(),
    tipo: z.enum(['GENERAL', 'MOTOR']).optional(),
    type: z.enum(['GENERAL', 'MOTOR']).optional(),
    factorArranque: z.number().positive().max(10).optional(),
    startupFactor: z.number().positive().max(10).optional()
}).passthrough();

export const calculateSchema = z.object({
    equipos: z.array(equipmentSchema).max(200).optional(),
    equipment: z.array(equipmentSchema).max(200).optional(),
    consumoMensualKWh: z.number().positive().max(100000).optional(),
    monthlyConsumptionKWh: z.number().positive().max(100000).optional(),
    cargaPicoKW: z.number().positive().max(10000).optional(),
    peakLoadKW: z.number().positive().max(10000).optional(),
    tecnologia: z.enum(['LITIO', 'GEL_AGM']).optional(),
    technology: z.enum(['LITIO', 'GEL_AGM']).optional(),
    autonomiaDias: z.number().positive().max(30).optional(),
    autonomyDays: z.number().positive().max(30).optional(),
    voltajeBancoV: z.number().positive().max(1000).optional(),
    bankVoltageV: z.number().positive().max(1000).optional(),
    factorPotencia: z.number().min(0.5).max(1).optional(),
    powerFactor: z.number().min(0.5).max(1).optional(),
    bateriaReferencia: z.object({
        voltajeV: z.number().positive().max(1000).optional(),
        capacidadAh: z.number().positive().max(10000).optional(),
        voltageV: z.number().positive().max(1000).optional(),
        capacityAh: z.number().positive().max(10000).optional()
    }).partial().optional(),
    batteryReference: z.object({
        voltajeV: z.number().positive().max(1000).optional(),
        capacidadAh: z.number().positive().max(10000).optional(),
        voltageV: z.number().positive().max(1000).optional(),
        capacityAh: z.number().positive().max(10000).optional()
    }).partial().optional(),
    overrides: z.object({
        hsp: z.number().min(3).max(7).optional(),
        eficienciaGlobal: z.number().min(0.6).max(0.95).optional(),
        efficiency: z.number().min(0.6).max(0.95).optional(),
        factorSeguridadInversor: z.number().min(1).max(1.5).optional(),
        inverterSafetyFactor: z.number().min(1).max(1.5).optional()
    }).partial().optional(),
    ocrId: z.string().trim().max(100).optional()
}).passthrough().refine((data) => {
    const hasEquipos = Array.isArray(data.equipos) && data.equipos.length > 0;
    const hasEquipment = Array.isArray(data.equipment) && data.equipment.length > 0;
    const hasMonthly = typeof data.consumoMensualKWh === 'number' || typeof data.monthlyConsumptionKWh === 'number';
    return hasEquipos || hasEquipment || hasMonthly;
}, {
    message: 'Debe indicar equipos (equipos/equipment) o consumo mensual (consumoMensualKWh/monthlyConsumptionKWh).',
    path: ['equipos']
});

export const confirmOcrSchema = z.object({
    ocrId: z.string().trim().min(1).max(100),
    confirmado: z.boolean().optional(),
    confirmed: z.boolean().optional(),
    campos: z.record(z.any()).optional(),
    fields: z.record(z.any()).optional()
}).passthrough();

export const quoteSchema = z.object({
    calculoId: z.string().trim().min(1).max(100).optional(),
    calculationId: z.string().trim().min(1).max(100).optional()
}).passthrough().refine((d) => d.calculoId || d.calculationId, {
    message: 'calculoId (o calculationId) es requerido.',
    path: ['calculoId']
});

const booleanQuery = z.preprocess((value) => {
    if (value === undefined || typeof value === 'boolean') return value;
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    return value;
}, z.boolean().optional());

export const inventoryQuerySchema = z.object({
    warehouse: z.enum(['Coro', 'Punto Fijo']).optional(),
    almacen: z.enum(['Coro', 'Punto Fijo']).optional(),
    category: z.enum(['panel', 'inverter', 'battery', 'accessory']).optional(),
    tipo: z.enum(['panel', 'inverter', 'battery', 'accessory']).optional(),
    onlyAvailable: booleanQuery,
    soloDisponible: booleanQuery
}).passthrough();


export const registerSchema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(6).max(128),
    role: z.enum(['admin', 'tecnico', 'cliente']).optional()
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(128)
});
