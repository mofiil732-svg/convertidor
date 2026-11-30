/**
 * converter.js — Lógica pura del convertidor de unidades.
 *
 * Etapas del algoritmo cubiertas aquí:
 *   2. Entradas      → validar magnitud, valor numérico y unidades.
 *   4. Proceso       → factores de conversión / fórmulas de temperatura.
 *   5. Validación    → datos no numéricos, unidades incompatibles,
 *                      opciones inválidas y cero absoluto.
 *   6. Salidas       → resultado con símbolo de unidad.
 *
 * No depende de Express: es un módulo reutilizable (API, CLI, tests).
 */

const { MAGNITUDES, MAGNITUD_IDS } = require('./units');

/** Códigos de error para que el consumidor pueda reaccionar programáticamente. */
const ERROR_CODES = {
  INVALID_MAGNITUDE: 'INVALID_MAGNITUDE', // opción de magnitud inválida
  INVALID_VALUE: 'INVALID_VALUE', // dato no numérico
  INVALID_UNIT: 'INVALID_UNIT', // unidad desconocida o incompatible con la magnitud
  BELOW_ABSOLUTE_ZERO: 'BELOW_ABSOLUTE_ZERO' // temperatura < 0 K
};

class ConverterError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'ConverterError';
    this.code = code;
  }
}

/**
 * Convierte un valor de entrada en número real.
 * Acepta: number, "12.5", "12,5" (coma decimal, formato local), " 7 ".
 * Rechaza: NaN, Infinity, vacíos, textos no numéricos.
 */
function parseValue(input) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new ConverterError(
        'El valor debe ser un número finito (no se admiten NaN ni Infinity).',
        ERROR_CODES.INVALID_VALUE
      );
    }
    return input;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim().replace(/\s/g, '');
    if (trimmed === '') {
      throw new ConverterError('El valor no puede estar vacío.', ERROR_CODES.INVALID_VALUE);
    }
    // Normaliza formato local → número:
    //   "273,15"  → 273.15  (una coma = decimal)
    //   "1,234"   → 1234    (comas múltiples = separadores de miles)
    const parts = trimmed.split(',');
    const normalized =
      parts.length === 2 ? parts.join('.') : parts.length > 2 ? parts.join('') : trimmed;
    const n = Number(normalized);
    if (!Number.isFinite(n)) {
      throw new ConverterError(
        `"${input}" no es un dato numérico válido. Ingrese solo números.`,
        ERROR_CODES.INVALID_VALUE
      );
    }
    return n;
  }

  throw new ConverterError(
    `El valor debe ser numérico, se recibió ${typeof input}.`,
    ERROR_CODES.INVALID_VALUE
  );
}

/**
 * Busca la unidad dentro de la magnitud seleccionada.
 * Acepta el id exacto, sin distinguir mayúsculas, y alias (ej: "celsius").
 * Si la unidad existe pero en OTRA magnitud → error de incompatibilidad.
 */
function findUnit(magnitude, unitInput) {
  if (typeof unitInput !== 'string' || unitInput.trim() === '') {
    throw new ConverterError('Debe indicar la unidad de origen y la de destino.', ERROR_CODES.INVALID_UNIT);
  }

  const raw = unitInput.trim();
  const lower = raw.toLowerCase();

  // 1) Coincidencia exacta dentro de la magnitud
  const exact = magnitude.unidades[raw];
  if (exact) return exact;

  // 2) Coincidencia por id/alias sin distinguir mayúsculas
  for (const unit of Object.values(magnitude.unidades)) {
    if (
      unit.id.toLowerCase() === lower ||
      unit.simbolo.toLowerCase() === lower ||
      (unit.alias || []).some((a) => a.toLowerCase() === lower)
    ) {
      return unit;
    }
  }

  // 3) ¿La unidad existe en OTRA magnitud? → incompatibilidad
  for (const mag of Object.values(MAGNITUDES)) {
    const foreign = Object.values(mag.unidades).find(
      (u) => u.id.toLowerCase() === lower || u.simbolo.toLowerCase() === lower
    );
    if (foreign) {
      throw new ConverterError(
        `La unidad "${raw}" pertenece a la magnitud "${mag.nombre}", ` +
          `no es compatible con "${magnitude.nombre}".`,
        ERROR_CODES.INVALID_UNIT
      );
    }
  }

  throw new ConverterError(
    `La unidad "${raw}" no existe en la magnitud "${magnitude.nombre}".`,
    ERROR_CODES.INVALID_UNIT
  );
}

/** Elimina el ruido de coma flotante: 3.1068559611866697 → 3.10685596119 */
function tidy(n) {
  if (n === 0) return 0;
  return Number(n.toPrecision(12));
}

/* ------------------------- Fórmulas de temperatura ------------------------ */

/** Convierte cualquier temperatura a la base interna (°C). */
function toCelsius(value, unitId) {
  switch (unitId) {
    case 'C':
      return value;
    case 'F':
      return ((value - 32) * 5) / 9; // °C = (°F − 32) × 5/9
    case 'K':
      return value - 273.15; // °C = K − 273,15
    default:
      throw new ConverterError(`Unidad de temperatura desconocida: "${unitId}".`, ERROR_CODES.INVALID_UNIT);
  }
}

/** Convierte desde la base interna (°C) a la unidad destino. */
function fromCelsius(celsius, unitId) {
  switch (unitId) {
    case 'C':
      return celsius;
    case 'F':
      return celsius * (9 / 5) + 32; // °F = (°C × 9/5) + 32
    case 'K':
      return celsius + 273.15; // K = °C + 273,15
    default:
      throw new ConverterError(`Unidad de temperatura desconocida: "${unitId}".`, ERROR_CODES.INVALID_UNIT);
  }
}

/**
 * Conversión de temperatura: fórmulas específicas, NO factor multiplicativo.
 * Valida además el cero absoluto (0 K = −273,15 °C = −459,67 °F).
 */
function convertTemperature(value, fromUnit, toUnit) {
  const celsius = toCelsius(value, fromUnit.id);
  const result = fromCelsius(celsius, toUnit.id);

  if (celsius < -273.15 - 1e-9) {
    throw new ConverterError(
      `El valor equivale a ${tidy(celsius)} °C, por debajo del cero absoluto (−273,15 °C / 0 K).`,
      ERROR_CODES.BELOW_ABSOLUTE_ZERO
    );
  }

  return tidy(result);
}

/* --------------------------- Conversión principal -------------------------- */

/**
 * Ejecuta una conversión completa.
 *
 * @param {Object} params
 * @param {string} params.magnitud  - id de la magnitud (longitud|area|volumen|masa|tiempo|temperatura)
 * @param {number|string} params.valor - valor a convertir (acepta coma decimal)
 * @param {string} params.origen   - unidad de origen (id o símbolo)
 * @param {string} params.destino  - unidad de destino (id o símbolo)
 * @returns {Object} resultado enriquecido con símbolo, factores y fórmula usada
 */
function convert({ magnitud, valor, origen, destino }) {
  // --- 5. Validación: opción de magnitud inválida ---
  const magId = typeof magnitud === 'string' ? magnitud.trim().toLowerCase() : '';
  if (!MAGNITUD_IDS.includes(magId)) {
    throw new ConverterError(
      `Opción inválida: "${magnitud}". Las magnitudes permitidas son: ${MAGNITUD_IDS.join(', ')}.`,
      ERROR_CODES.INVALID_MAGNITUDE
    );
  }
  const magnitude = MAGNITUDES[magId];

  // --- 5. Validación: dato no numérico ---
  const value = parseValue(valor);

  // --- 5. Validación: unidades desconocidas / incompatibles ---
  const from = findUnit(magnitude, origen);
  const to = findUnit(magnitude, destino);

  // --- 4. Proceso ---
  let result;
  let formula;

  if (magnitude.tipo === 'formula') {
    // Consideración especial: temperatura con fórmulas específicas
    result = convertTemperature(value, from, to);
    formula = temperatureFormula(from.id, to.id);
  } else {
    // Conversión por factor: valor × factor_origen ÷ factor_destino
    result = tidy((value * from.factor) / to.factor);
    formula = `${value} × ${from.factor} ÷ ${to.factor}`;
  }

  // --- 6. Salida: resultado con su símbolo de unidad ---
  return {
    ok: true,
    magnitud: { id: magnitude.id, nombre: magnitude.nombre },
    entrada: { valor: value, unidad: { id: from.id, nombre: from.nombre, simbolo: from.simbolo } },
    destino: { id: to.id, nombre: to.nombre, simbolo: to.simbolo },
    resultado: result,
    simbolo: to.simbolo,
    texto: `${result} ${to.simbolo}`,
    formula,
    factorOrigen: from.factor ?? null,
    factorDestino: to.factor ?? null
  };
}

/** Describe la fórmula de temperatura usada (para documentar el proceso). */
function temperatureFormula(fromId, toId) {
  const MAP = {
    'F>C': '°C = (°F − 32) × 5/9',
    'C>F': '°F = (°C × 9/5) + 32',
    'K>C': '°C = K − 273,15',
    'C>K': 'K = °C + 273,15',
    'F>K': 'K = ((°F − 32) × 5/9) + 273,15',
    'K>F': '°F = ((K − 273,15) × 9/5) + 32'
  };
  if (fromId === toId) return 'Misma unidad: el valor no cambia.';
  return MAP[`${fromId}>${toId}`] || 'Fórmula de temperatura';
}

/** Devuelve el menú completo de magnitudes y unidades (etapa 3). */
function getMenu() {
  return MAGNITUD_IDS.map((id) => {
    const m = MAGNITUDES[id];
    return {
      id: m.id,
      nombre: m.nombre,
      tipo: m.tipo,
      unidades: Object.values(m.unidades).map((u) => ({
        id: u.id,
        nombre: u.nombre,
        simbolo: u.simbolo,
        factor: u.factor ?? null
      }))
    };
  });
}

module.exports = {
  convert,
  getMenu,
  parseValue,
  ConverterError,
  ERROR_CODES,
  MAGNITUDES
};
