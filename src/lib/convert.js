/**
 * Motor de conversión + validación de datos.
 * Cumple la etapa "Validación" del taller:
 *  - datos no numéricos
 *  - unidades incompatibles
 *  - opciones inválidas
 *  - temperatura bajo cero absoluto (físicamente imposible)
 */
import { getMagnitud, getUnidad } from '../data/units.js'

/** Normaliza la entrada: acepta coma decimal (es-CO) y espacios. */
export function parseValor(texto) {
  if (texto === null || texto === undefined) return { ok: false, error: 'vacío' }
  const limpio = String(texto).trim().replace(/\s+/g, '').replace(',', '.')
  if (limpio === '') return { ok: false, error: 'vacío' }
  // Permite notación científica simple (1e3) además de decimales.
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(limpio)) {
    return { ok: false, error: 'no-numérico' }
  }
  const n = Number(limpio)
  if (!Number.isFinite(n)) return { ok: false, error: 'no-numérico' }
  return { ok: true, valor: n }
}

const CERO_ABSOLUTO_C = -273.15

/**
 * Ejecuta la conversión. Devuelve { ok, resultado, error, detalle }.
 * `detalle` explica el proceso (útil para la sección educativa).
 */
export function convertir({ magnitudId, valor, origenId, destinoId }) {
  const magnitud = getMagnitud(magnitudId)
  if (!magnitud) return { ok: false, error: 'Magnitud inválida.' }

  const origen = getUnidad(magnitudId, origenId)
  const destino = getUnidad(magnitudId, destinoId)
  if (!origen || !destino) {
    return { ok: false, error: 'Unidades incompatibles con la magnitud seleccionada.' }
  }

  const parsed = parseValor(valor)
  if (!parsed.ok) {
    return {
      ok: false,
      error:
        parsed.error === 'vacío'
          ? 'Ingresa un valor para convertir.'
          : 'El valor debe ser numérico (se acepta coma o punto decimal).',
    }
  }

  const v = parsed.valor

  // Validación física: ninguna temperatura puede estar bajo el cero absoluto.
  if (magnitudId === 'temperatura') {
    const enCelsius = origen.toBase(v)
    if (enCelsius < CERO_ABSOLUTO_C - 1e-9) {
      return {
        ok: false,
        error: `Temperatura bajo el cero absoluto (${CERO_ABSOLUTO_C} °C). Revisa el valor.`,
      }
    }
  }

  const base = origen.toBase(v)
  const resultado = destino.fromBase(base)

  const detalle =
    magnitudId === 'temperatura'
      ? `${origen.simbolo} → °C → ${destino.simbolo} (fórmulas específicas)`
      : `${v} ${origen.simbolo} × (${origen.factor} / ${destino.factor}) = resultado en ${destino.simbolo}`

  return { ok: true, resultado, detalle, valorBase: base }
}

/** Formatea el resultado con precisión adaptable y localización es-CO. */
export function formatearResultado(n, decimales = 6) {
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs !== 0 && (abs < 1e-6 || abs >= 1e15)) {
    return n.toExponential(4).replace('.', ',')
  }
  // Precisión dinámica: enteros sin decimales, el resto hasta `decimales`.
  const entero = Number.isInteger(n)
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: entero ? 0 : decimales,
  }).format(n)
}

/** Resumen del factor entre dos unidades (para la tabla de equivalencias). */
export function factorEntre(magnitudId, origenId, destinoId) {
  const o = getUnidad(magnitudId, origenId)
  const d = getUnidad(magnitudId, destinoId)
  if (!o || !d) return null
  if (magnitudId === 'temperatura') return null
  return o.factor / d.factor
}
