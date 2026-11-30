import { useEffect, useState } from 'react'
import { AlertCircle, ArrowRightLeft, Check, Copy, Sigma } from 'lucide-react'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber.js'
import { formatearResultado } from '../lib/convert.js'
import { PALETAS } from '../data/units.js'

/**
 * Resultado en vivo: número animado (count-up), símbolo de la unidad,
 * fórmula aplicada y acciones de copiar / guardar en el historial.
 */
export default function ResultCard({
  magnitud,
  origen,
  destino,
  conversion,
  valorParseado,
  decimales,
  onCopiar,
  onGuardar,
  pulso,
  esVacio,
}) {
  const p = PALETAS[magnitud.color]
  const ok = conversion.ok
  const animado = useAnimatedNumber(ok ? conversion.resultado : NaN, 480)
  const [copiado, setCopiado] = useState(false)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    if (!pulso) return
    setFlash(true)
    const t = setTimeout(() => setFlash(false), 420)
    return () => clearTimeout(t)
  }, [pulso])

  const copiar = async () => {
    const exito = await onCopiar()
    if (exito) {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1600)
    }
  }

  // Línea educativa: fórmula de temperatura o factor entre unidades.
  const detalle =
    magnitud.id === 'temperatura'
      ? destino.formula ?? origen.formula ?? 'Conversión mediante fórmulas específicas'
      : `1 ${origen.simbolo} = ${formatearResultado(origen.factor / destino.factor, decimales)} ${destino.simbolo}`

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-5 transition-colors duration-500 ${
        ok ? `${p.borde} ${p.fondo}` : 'borde field'
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br ${p.gradiente} blur-2xl transition-opacity duration-700 ${ok ? 'opacity-100' : 'opacity-30'}`}
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] tx3">
            Resultado
          </span>
          {ok && (
            <span className={`flex items-center gap-1 text-[10px] font-medium ${p.texto}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${p.punto} animate-pulse`} />
              en vivo
            </span>
          )}
        </div>

        <div aria-live="polite" className="mt-2 min-h-[76px]">
          {ok ? (
            <div className={flash ? 'animate-pop' : ''}>
              <p className="font-mono text-xs tx3">
                {formatearResultado(valorParseado, decimales)} {origen.simbolo} =
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className={`tabular font-display text-4xl font-bold tracking-tight sm:text-5xl ${p.texto}`}>
                  {formatearResultado(animado, decimales)}
                </span>
                <span className="font-display text-xl font-semibold tx2 sm:text-2xl">
                  {destino.simbolo}
                </span>
              </p>
            </div>
          ) : esVacio ? (
            <div className="pt-1">
              <p className="font-display text-3xl font-bold tx3">—</p>
              <p className="mt-1 text-xs leading-relaxed tx3">
                Escribe un valor y verás el resultado al instante.
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 pt-1">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-500" />
              <div>
                <p className="font-display text-3xl font-bold tx3">—</p>
                <p className="mt-1 text-xs leading-relaxed text-rose-500 dark:text-rose-400">
                  {conversion.error}
                </p>
              </div>
            </div>
          )}
        </div>

        {ok && (
          <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] tx3">
            <Sigma size={12} className={p.texto} />
            {detalle}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onGuardar}
            disabled={!ok}
            className={`flex items-center gap-2 rounded-xl bg-gradient-to-r px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${p.boton} ${p.sombra}`}
          >
            <ArrowRightLeft size={15} />
            Convertir
          </button>
          <button
            type="button"
            onClick={copiar}
            disabled={!ok}
            className="flex items-center gap-2 rounded-xl border borde field px-4 py-2.5 text-sm font-medium tx2 transition-colors hover:tx1 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copiado ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>

        <p className="mt-3 text-[11px] tx3">
          El resultado se actualiza mientras escribes · pulsa{' '}
          <kbd className="rounded border borde field px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>{' '}
          o «Convertir» para guardarlo en el historial.
        </p>
      </div>
    </div>
  )
}
