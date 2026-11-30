/**
 * units.js — Definición de las seis magnitudes físicas y sus unidades.
 *
 * Cada magnitud (excepto temperatura) almacena un `factor` que expresa
 * cuántas unidades base equivalen a 1 de esa unidad:
 *   - Longitud   → base: metro (m)
 *   - Área       → base: metro cuadrado (m²)
 *   - Volumen    → base: metro cúbico (m³)
 *   - Masa       → base: kilogramo (kg)
 *   - Tiempo     → base: segundo (s)
 *
 * La temperatura NO usa factor multiplicativo: se maneja con fórmulas
 * específicas (ver src/converter.js).
 */

const MAGNITUDES = {
  longitud: {
    id: 'longitud',
    nombre: 'Longitud',
    tipo: 'factor', // conversión multiplicativa
    base: 'm',
    unidades: {
      km: { id: 'km', nombre: 'Kilómetro', simbolo: 'km', factor: 1000 },
      m: { id: 'm', nombre: 'Metro', simbolo: 'm', factor: 1 },
      cm: { id: 'cm', nombre: 'Centímetro', simbolo: 'cm', factor: 0.01 },
      mm: { id: 'mm', nombre: 'Milímetro', simbolo: 'mm', factor: 0.001 },
      mi: { id: 'mi', nombre: 'Milla', simbolo: 'mi', factor: 1609.344 },
      yd: { id: 'yd', nombre: 'Yarda', simbolo: 'yd', factor: 0.9144 },
      ft: { id: 'ft', nombre: 'Pie', simbolo: 'ft', factor: 0.3048 },
      in: { id: 'in', nombre: 'Pulgada', simbolo: 'in', factor: 0.0254 }
    }
  },

  area: {
    id: 'area',
    nombre: 'Área',
    tipo: 'factor',
    base: 'm2',
    unidades: {
      km2: { id: 'km2', nombre: 'Kilómetro cuadrado', simbolo: 'km²', factor: 1e6 },
      ha: { id: 'ha', nombre: 'Hectárea', simbolo: 'ha', factor: 10000 },
      m2: { id: 'm2', nombre: 'Metro cuadrado', simbolo: 'm²', factor: 1 },
      cm2: { id: 'cm2', nombre: 'Centímetro cuadrado', simbolo: 'cm²', factor: 1e-4 },
      yd2: { id: 'yd2', nombre: 'Yarda cuadrada', simbolo: 'yd²', factor: 0.83612736 },
      ft2: { id: 'ft2', nombre: 'Pie cuadrado', simbolo: 'ft²', factor: 0.09290304 },
      acre: { id: 'acre', nombre: 'Acre', simbolo: 'acre', factor: 4046.8564224 },
      in2: { id: 'in2', nombre: 'Pulgada cuadrada', simbolo: 'in²', factor: 0.00064516 }
    }
  },

  volumen: {
    id: 'volumen',
    nombre: 'Volumen',
    tipo: 'factor',
    base: 'm3',
    unidades: {
      m3: { id: 'm3', nombre: 'Metro cúbico', simbolo: 'm³', factor: 1 },
      L: { id: 'L', nombre: 'Litro', simbolo: 'L', factor: 0.001 },
      mL: { id: 'mL', nombre: 'Mililitro', simbolo: 'mL', factor: 1e-6 },
      cm3: { id: 'cm3', nombre: 'Centímetro cúbico', simbolo: 'cm³', factor: 1e-6 },
      gal: { id: 'gal', nombre: 'Galón (US)', simbolo: 'gal', factor: 0.003785411784 },
      ft3: { id: 'ft3', nombre: 'Pie cúbico', simbolo: 'ft³', factor: 0.028316846592 },
      in3: { id: 'in3', nombre: 'Pulgada cúbica', simbolo: 'in³', factor: 1.6387064e-5 }
    }
  },

  masa: {
    id: 'masa',
    nombre: 'Masa',
    tipo: 'factor',
    base: 'kg',
    unidades: {
      t: { id: 't', nombre: 'Tonelada', simbolo: 't', factor: 1000 },
      kg: { id: 'kg', nombre: 'Kilogramo', simbolo: 'kg', factor: 1 },
      g: { id: 'g', nombre: 'Gramo', simbolo: 'g', factor: 0.001 },
      mg: { id: 'mg', nombre: 'Miligramo', simbolo: 'mg', factor: 1e-6 },
      lb: { id: 'lb', nombre: 'Libra', simbolo: 'lb', factor: 0.45359237 },
      oz: { id: 'oz', nombre: 'Onza', simbolo: 'oz', factor: 0.028349523125 }
    }
  },

  tiempo: {
    id: 'tiempo',
    nombre: 'Tiempo',
    tipo: 'factor',
    base: 's',
    unidades: {
      semana: { id: 'semana', nombre: 'Semana', simbolo: 'sem', factor: 604800 },
      d: { id: 'd', nombre: 'Día', simbolo: 'd', factor: 86400 },
      h: { id: 'h', nombre: 'Hora', simbolo: 'h', factor: 3600 },
      min: { id: 'min', nombre: 'Minuto', simbolo: 'min', factor: 60 },
      s: { id: 's', nombre: 'Segundo', simbolo: 's', factor: 1 },
      ms: { id: 'ms', nombre: 'Milisegundo', simbolo: 'ms', factor: 0.001 }
    }
  },

  temperatura: {
    id: 'temperatura',
    nombre: 'Temperatura',
    tipo: 'formula', // conversión con fórmulas específicas (NO multiplicativa)
    base: 'C',
    unidades: {
      C: { id: 'C', nombre: 'Celsius', simbolo: '°C', alias: ['celsius', 'centigrados'] },
      F: { id: 'F', nombre: 'Fahrenheit', simbolo: '°F', alias: ['fahrenheit'] },
      K: { id: 'K', nombre: 'Kelvin', simbolo: 'K', alias: ['kelvin'] }
    }
  }
};

/** Lista de ids de magnitudes válidos (las 6 opciones del menú). */
const MAGNITUD_IDS = Object.keys(MAGNITUDES);

module.exports = { MAGNITUDES, MAGNITUD_IDS };
