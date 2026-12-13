import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSchema, quoteSchema, inventoryQuerySchema } from '../api/solar/solar.validation.js';

test('calculateSchema rechaza un cuerpo vacío', () => {
  const result = calculateSchema.safeParse({});
  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].path[0], 'equipos');
});

test('calculateSchema acepta equipos válidos', () => {
  const result = calculateSchema.safeParse({
    equipment: [{ name: 'Nevera', powerW: 150, quantity: 1, hoursPerDay: 24 }],
  });
  assert.equal(result.success, true);
});

test('calculateSchema acepta flujo OCR confirmado', () => {
  const result = calculateSchema.safeParse({ origen: 'OCR', ocrId: 'ocr_12345678' });
  assert.equal(result.success, true);
});

test('quoteSchema exige calculoId o calculationId', () => {
  assert.equal(quoteSchema.safeParse({}).success, false);
  assert.equal(quoteSchema.safeParse({ calculationId: 'calc_1234' }).success, true);
});

test('inventoryQuerySchema convierte booleanos de query', () => {
  const result = inventoryQuerySchema.safeParse({ onlyAvailable: 'true', category: 'panel' });
  assert.equal(result.success, true);
  assert.equal(result.data.onlyAvailable, true);
});
