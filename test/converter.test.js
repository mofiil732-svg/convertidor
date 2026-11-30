/**
 * Tests de la lógica del convertidor (node:test, sin dependencias extra).
 * Ejecutar con: npm test
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { convert, getMenu, ConverterError, ERROR_CODES } = require('../src/converter');

/* ----------------------------- Menú (etapa 3) ----------------------------- */
test('el menú incluye las seis magnitudes', () => {
  const menu = getMenu();
  const ids = menu.map((m) => m.id);
  assert.deepEqual(ids, ['longitud', 'area', 'volumen', 'masa', 'tiempo', 'temperatura']);
  for (const m of menu) assert.ok(m.unidades.length >= 3, `${m.id} debe tener unidades`);
});

/* ------------------------- Longitud (factores) ---------------------------- */
test('longitud: km → mi', () => {
  const r = convert({ magnitud: 'longitud', valor: 1, origen: 'km', destino: 'mi' });
  assert.ok(Math.abs(r.resultado - 0.6213711922) < 1e-9);
  assert.equal(r.simbolo, 'mi');
});

test('longitud: pulgadas → centímetros', () => {
  const r = convert({ magnitud: 'longitud', valor: 2, origen: 'in', destino: 'cm' });
  assert.equal(r.resultado, 5.08);
  assert.equal(r.simbolo, 'cm');
});

/* ---------------------------- Área (factores) ----------------------------- */
test('área: hectárea → m²', () => {
  const r = convert({ magnitud: 'area', valor: 1.5, origen: 'ha', destino: 'm2' });
  assert.equal(r.resultado, 15000);
  assert.equal(r.simbolo, 'm²');
});

/* -------------------------- Volumen (factores) ---------------------------- */
test('volumen: litros → galones (US)', () => {
  const r = convert({ magnitud: 'volumen', valor: 10, origen: 'L', destino: 'gal' });
  assert.ok(Math.abs(r.resultado - 2.641720524) < 1e-9);
  assert.equal(r.simbolo, 'gal');
});

/* ---------------------------- Masa (factores) ----------------------------- */
test('masa: libras → kilogramos', () => {
  const r = convert({ magnitud: 'masa', valor: 2.2, origen: 'lb', destino: 'kg' });
  assert.ok(Math.abs(r.resultado - 0.997903214) < 1e-9);
  assert.equal(r.simbolo, 'kg');
});

/* --------------------------- Tiempo (factores) ---------------------------- */
test('tiempo: horas → minutos', () => {
  const r = convert({ magnitud: 'tiempo', valor: 2.5, origen: 'h', destino: 'min' });
  assert.equal(r.resultado, 150);
  assert.equal(r.simbolo, 'min');
});

/* ------------------- Temperatura (fórmulas específicas) ------------------- */
test('temperatura: °C → °F usa °F = (°C × 9/5) + 32', () => {
  const r = convert({ magnitud: 'temperatura', valor: 100, origen: 'C', destino: 'F' });
  assert.equal(r.resultado, 212);
  assert.equal(r.simbolo, '°F');
});

test('temperatura: °F → °C usa °C = (°F − 32) × 5/9', () => {
  const r = convert({ magnitud: 'temperatura', valor: 32, origen: 'F', destino: 'C' });
  assert.equal(r.resultado, 0);
});

test('temperatura: °C → K usa K = °C + 273,15', () => {
  const r = convert({ magnitud: 'temperatura', valor: 25, origen: 'C', destino: 'K' });
  assert.equal(r.resultado, 298.15);
  assert.equal(r.simbolo, 'K');
});

test('temperatura: K → °C', () => {
  const r = convert({ magnitud: 'temperatura', valor: 0, origen: 'K', destino: 'C' });
  assert.equal(r.resultado, -273.15);
});

test('temperatura: acepta unidades con símbolo ° y alias en español', () => {
  const r = convert({ magnitud: 'temperatura', valor: 0, origen: '°C', destino: 'celsius' });
  assert.equal(r.resultado, 0);
});

/* ------------------------- 5. Validación de datos ------------------------- */
test('rechaza magnitud inválida (opción inválida)', () => {
  assert.throws(
    () => convert({ magnitud: 'velocidad', valor: 1, origen: 'm', destino: 'km' }),
    (err) => err instanceof ConverterError && err.code === ERROR_CODES.INVALID_MAGNITUDE
  );
});

test('rechaza valores no numéricos', () => {
  assert.throws(
    () => convert({ magnitud: 'longitud', valor: 'abc', origen: 'm', destino: 'km' }),
    (err) => err instanceof ConverterError && err.code === ERROR_CODES.INVALID_VALUE
  );
  assert.throws(
    () => convert({ magnitud: 'longitud', valor: '', origen: 'm', destino: 'km' }),
    (err) => err.code === ERROR_CODES.INVALID_VALUE
  );
  assert.throws(
    () => convert({ magnitud: 'longitud', valor: NaN, origen: 'm', destino: 'km' }),
    (err) => err.code === ERROR_CODES.INVALID_VALUE
  );
});

test('rechaza unidades incompatibles con la magnitud', () => {
  // "kg" existe, pero no pertenece a longitud
  assert.throws(
    () => convert({ magnitud: 'longitud', valor: 5, origen: 'kg', destino: 'm' }),
    (err) => err instanceof ConverterError && err.code === ERROR_CODES.INVALID_UNIT
  );
});

test('rechaza unidades desconocidas', () => {
  assert.throws(
    () => convert({ magnitud: 'masa', valor: 5, origen: 'xyz', destino: 'kg' }),
    (err) => err.code === ERROR_CODES.INVALID_UNIT
  );
});

test('rechaza temperaturas por debajo del cero absoluto', () => {
  assert.throws(
    () => convert({ magnitud: 'temperatura', valor: -300, origen: 'C', destino: 'K' }),
    (err) => err.code === ERROR_CODES.BELOW_ABSOLUTE_ZERO
  );
  assert.throws(
    () => convert({ magnitud: 'temperatura', valor: -500, origen: 'F', destino: 'C' }),
    (err) => err.code === ERROR_CODES.BELOW_ABSOLUTE_ZERO
  );
});

/* ---------------- 6. Salidas y repetición (formato) ----------------------- */
test('acepta coma decimal (formato local) en el valor', () => {
  const r = convert({ magnitud: 'temperatura', valor: '273,15', origen: 'C', destino: 'K' });
  assert.equal(r.resultado, 546.3);
});

test('misma unidad origen y destino devuelve el mismo valor', () => {
  const r = convert({ magnitud: 'masa', valor: 7, origen: 'kg', destino: 'kg' });
  assert.equal(r.resultado, 7);
});

test('la salida incluye símbolo y texto formateado', () => {
  const r = convert({ magnitud: 'tiempo', valor: 1, origen: 'd', destino: 'h' });
  assert.equal(r.simbolo, 'h');
  assert.equal(r.texto, '24 h');
});
