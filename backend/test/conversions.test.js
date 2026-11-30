/**
 * conversions.test.js — Verificación exhaustiva de la corrección del backend.
 *
 * 1. Valores de referencia independientes para las 6 magnitudes.
 * 2. Round-trip (A→B→A) para TODOS los pares de unidades de cada magnitud.
 * 3. Validación estricta de parseValue (formatos locales, hex/bin/oct, etc.).
 *
 * Ejecutar con: npm test --workspace backend
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, parseValue, ConverterError, ERROR_CODES } from '../src/converter.js';
import { MAGNITUDES } from '../src/units.js';

const cerca = (a, b, eps = 1e-6) =>
  assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≈ ${b}`);

/* ------------------- 1. Valores de referencia ----------------------------- */
const REFERENCIAS = [
  ['longitud', 1, 'mi', 'km', 1.609344],
  ['longitud', 1, 'ft', 'm', 0.3048],
  ['longitud', 1, 'in', 'cm', 2.54],
  ['longitud', 1, 'yd', 'ft', 3],
  ['longitud', 1, 'km', 'm', 1000],
  ['longitud', 1, 'm', 'cm', 100],
  ['longitud', 1, 'mi', 'm', 1609.344],
  ['area', 1, 'acre', 'm2', 4046.8564224],
  ['area', 1, 'ha', 'm2', 10000],
  ['area', 1, 'yd2', 'ft2', 9],
  ['area', 1, 'km2', 'm2', 1e6],
  ['area', 1, 'ft2', 'in2', 144],
  ['volumen', 1, 'm3', 'L', 1000],
  ['volumen', 1, 'gal', 'L', 3.785411784],
  ['volumen', 1, 'ft3', 'L', 28.316846592],
  ['volumen', 1, 'L', 'mL', 1000],
  ['volumen', 1, 'gal', 'in3', 231],
  ['masa', 1, 'kg', 'lb', 2.2046226218487757],
  ['masa', 1, 'lb', 'kg', 0.45359237],
  ['masa', 1, 'lb', 'oz', 16],
  ['masa', 1, 't', 'kg', 1000],
  ['masa', 1, 'kg', 'g', 1000],
  ['tiempo', 1, 'h', 's', 3600],
  ['tiempo', 1, 'd', 'h', 24],
  ['tiempo', 1, 'semana', 'd', 7],
  ['tiempo', 1, 'min', 's', 60],
  ['temperatura', 0, 'C', 'F', 32],
  ['temperatura', 100, 'C', 'F', 212],
  ['temperatura', 0, 'C', 'K', 273.15],
  ['temperatura', 100, 'C', 'K', 373.15],
  ['temperatura', -40, 'C', 'F', -40],
  ['temperatura', 0, 'K', 'C', -273.15],
  ['temperatura', 0, 'K', 'F', -459.67],
  ['temperatura', 37, 'C', 'F', 98.6],
];

for (const [magnitud, valor, origen, destino, esperado] of REFERENCIAS) {
  test(`referencia: ${valor} ${origen} → ${destino} = ${esperado} (${magnitud})`, () => {
    const r = convert({ magnitud, valor, origen, destino });
    assert.equal(r.ok, true);
    cerca(r.resultado, esperado);
  });
}

/* ------------------- 2. Round-trip de todos los pares --------------------- */
for (const mag of Object.values(MAGNITUDES)) {
  const ids = Object.keys(mag.unidades);
  test(`round-trip completo: ${mag.nombre} (${ids.length}×${ids.length} pares)`, () => {
    const v = mag.id === 'temperatura' ? 25 : 7.3;
    for (const a of ids) {
      for (const b of ids) {
        const ab = convert({ magnitud: mag.id, valor: v, origen: a, destino: b });
        const ba = convert({ magnitud: mag.id, valor: ab.resultado, origen: b, destino: a });
        cerca(ba.resultado, v, 1e-6);
      }
    }
  });
}

/* ------------------- 3. Validación estricta de parseValue ----------------- */
test('parseValue: formatos locales de miles y decimal', () => {
  assert.equal(parseValue('273,15'), 273.15);      // coma decimal
  assert.equal(parseValue('12.5'), 12.5);          // punto decimal
  assert.equal(parseValue('1.234,56'), 1234.56);   // es-CO: punto miles + coma decimal
  assert.equal(parseValue('1,234.56'), 1234.56);   // en-US: coma miles + punto decimal
  assert.equal(parseValue('1,234,567'), 1234567);  // varias comas = miles
  assert.equal(parseValue('1.234.567'), 1234567);  // varios puntos = miles
  assert.equal(parseValue('1e3'), 1000);           // notación científica
  assert.equal(parseValue('  7  '), 7);            // espacios
  assert.equal(parseValue('-5,5'), -5.5);          // negativo con coma
  assert.equal(parseValue('.5'), 0.5);             // decimal sin entero
});

test('parseValue: rechaza hexadecimal, binario y octal', () => {
  for (const s of ['0x10', '0b101', '0o17', '0xFF']) {
    assert.throws(() => parseValue(s), (e) => e.code === ERROR_CODES.INVALID_VALUE, s);
  }
});

test('parseValue: rechaza no numéricos, vacíos y no finitos', () => {
  for (const s of ['abc', '', '12abc', '1_000', 'NaN', 'Infinity', '1,2,3.4.5']) {
    assert.throws(() => parseValue(s), (e) => e.code === ERROR_CODES.INVALID_VALUE, s);
  }
  assert.throws(() => parseValue(NaN), (e) => e.code === ERROR_CODES.INVALID_VALUE);
  assert.throws(() => parseValue(Infinity), (e) => e.code === ERROR_CODES.INVALID_VALUE);
  assert.throws(() => parseValue(null), (e) => e.code === ERROR_CODES.INVALID_VALUE);
  assert.throws(() => parseValue({}), (e) => e.code === ERROR_CODES.INVALID_VALUE);
});

/* ------------------- 4. Validación de la conversión ----------------------- */
test('convert: rechaza magnitud inválida', () => {
  assert.throws(
    () => convert({ magnitud: 'velocidad', valor: 1, origen: 'm', destino: 'km' }),
    (e) => e instanceof ConverterError && e.code === ERROR_CODES.INVALID_MAGNITUDE
  );
});

test('convert: rechaza unidad incompatible con la magnitud', () => {
  assert.throws(
    () => convert({ magnitud: 'longitud', valor: 1, origen: 'kg', destino: 'm' }),
    (e) => e.code === ERROR_CODES.INVALID_UNIT
  );
});

test('convert: rechaza temperatura bajo cero absoluto', () => {
  assert.throws(
    () => convert({ magnitud: 'temperatura', valor: -300, origen: 'C', destino: 'K' }),
    (e) => e.code === ERROR_CODES.BELOW_ABSOLUTE_ZERO
  );
  assert.throws(
    () => convert({ magnitud: 'temperatura', valor: -500, origen: 'F', destino: 'C' }),
    (e) => e.code === ERROR_CODES.BELOW_ABSOLUTE_ZERO
  );
  // Justo en el cero absoluto sí es válido
  assert.equal(convert({ magnitud: 'temperatura', valor: 0, origen: 'K', destino: 'C' }).resultado, -273.15);
});

test('convert: la salida incluye símbolo, texto y fórmula', () => {
  const r = convert({ magnitud: 'temperatura', valor: 100, origen: 'C', destino: 'F' });
  assert.equal(r.simbolo, '°F');
  assert.equal(r.texto, '212 °F');
  assert.ok(r.formula.includes('9/5'));
});
