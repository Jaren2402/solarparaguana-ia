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
import { calculateSchema, confirmOcrSchema, quoteSchema, inventoryQuerySchema } from './solar.validation.js';
import { requireAuth } from '../../middlewares/auth.js';

const router = Router();

router.get('/energy/constants', getConstants);
router.post('/energy/calculate', validateBody(calculateSchema), calculate);
// Alias del Manual Maestro / app Kotlin (Prompt 4.1)
router.post('/solar/calculate', validateBody(calculateSchema), calculate);

// Inventario protegido (requiere sesion) para cumplir control de acceso.
router.get('/inventory', requireAuth, validateQuery(inventoryQuerySchema), listarInventario);
router.post('/solar/ocr-parse', parsearOCR);
router.post('/solar/ocr-confirm', validateBody(confirmOcrSchema), confirmarOCR);
router.post('/solar/quote', validateBody(quoteSchema), cotizar);

export default router;
