import { Router } from 'express';
import {
    calculate,
    confirmarOCR,
    cotizar,
    getConstants,
    listarInventario,
    parsearOCR
} from './calculator.controller.js';
import { validateBody, validateQuery } from '../../middlewares/validate.js';
import { calculateSchema, confirmOcrSchema, quoteSchema, inventoryQuerySchema, ocrParseSchema } from './solar.validation.js';
import { validateJwt } from '../../middlewares/validate-jwt.js';

const router = Router();

router.get('/energy/constants', getConstants);
router.post('/energy/calculate', validateBody(calculateSchema), calculate);
// Alias del Manual Maestro / app Kotlin
router.post('/solar/calculate', validateBody(calculateSchema), calculate);

// Rutas canonicas en ingles plural (contrato oficial)
router.post('/calculations', validateBody(calculateSchema), calculate);
router.get('/inventories', validateJwt, validateQuery(inventoryQuerySchema), listarInventario);
router.post('/quotes', validateBody(quoteSchema), cotizar);

// Inventario protegido (requiere sesion)
router.get('/inventory', validateJwt, validateQuery(inventoryQuerySchema), listarInventario);
router.post('/solar/ocr-parse', validateBody(ocrParseSchema), parsearOCR);
router.post('/solar/ocr-confirm', validateBody(confirmOcrSchema), confirmarOCR);
router.post('/solar/quote', validateBody(quoteSchema), cotizar);

export default router;
