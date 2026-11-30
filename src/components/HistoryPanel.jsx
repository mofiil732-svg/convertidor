import { History, RotateCcw, Trash2, X } from 'lucide-react'
import { getMagnitud, getUnidad, PALETAS } from '../data/units.js'
import { formatearResultado } from '../lib/convert.js'
import { IconoMagnitud } from './Icons.jsx'

function tiempoRelativo(ts) {
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 45) return 'ahora'
  const m = Math.floor(s / 60)
  if (m < 60) return `hace ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `hace ${h} h`
  return new Date(ts).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
}

/** Historial persistente: restaurar, eliminar y vaciar. */
export default function HistoryPanel({ historial, onRestaurar, onEliminar, onLimpiar }) {
  return (
    <aside className="glass animate-fade-up flex flex-col rounded-3xl p-5" style={{ animationDelay: '160ms' }}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-sm font-bold tx1">
          <History size={15} className="text-cyan-500" />
          Historial
          {historial.length > 0 && (
            <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-600 dark:text-cyan-300">
              {historial.length}
            </span>
          )}
        </h3>
        {historial.length > 0 && (
          <button
            type="button"
            onClick={onLimpiar}
            className="flex items-center gap-1 text-[11px] tx3 transition-colors hover:text-rose-500"
            title="Vaciar historial"
          >
            <Trash2 size={12} />
            Vaciar
          </button>
        )}
      </div>

      {historial.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10">
            <History size={20} className="text-cyan-500" />
          </span>
          <p className="mt-3 text-sm font-semibold tx1">Sin conversiones aún</p>
          <p className="mt-1 max-w-[210px] text-xs leading-relaxed tx3">
            Pulsa «Convertir» y tus resultados aparecerán aquí para reutilizarlos.
          </p>
        </div>
      ) : (
        <ul className="max-h-[430px] space-y-2 overflow-y-auto pr-1">
          {historial.map((h) => {
            const m = getMagnitud(h.magnitudId)
            if (!m) return null
            const p = PALETAS[m.color]
            const o = getUnidad(h.magnitudId, h.origenId)
            const d = getUnidad(h.magnitudId, h.destinoId)
            return (
              <li
                key={h.id}
                className="group flex animate-fade-up items-center gap-2.5 rounded-xl border borde field px-3 py-2.5 transition-colors hover:border-cyan-500/30"
              >
                <button
                  type="button"
                  onClick={() => onRestaurar(h)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  title="Restaurar esta conversión"
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${p.fondo} ${p.texto}`}>
                    <IconoMagnitud id={m.id} size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="tabular block truncate font-mono text-xs font-semibold tx1">
                      {formatearResultado(h.valor, h.decimales)} {o?.simbolo} → {formatearResultado(h.resultado, h.decimales)} {d?.simbolo}
                    </span>
                    <span className="block text-[10px] tx3">
                      {m.nombre} · {tiempoRelativo(h.ts)}
                    </span>
                  </span>
                </button>
                <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => onRestaurar(h)}
                    aria-label="Restaurar conversión"
                    className="rounded-md p-1.5 tx3 transition-colors hover:text-cyan-500"
                  >
                    <RotateCcw size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEliminar(h.id)}
                    aria-label="Eliminar del historial"
                    className="rounded-md p-1.5 tx3 transition-colors hover:text-rose-500"
                  >
                    <X size={13} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-3 border-t borde pt-3 text-[10px] leading-relaxed tx3">
        Toca una conversión para restaurarla. Se guarda en tu navegador, no en un servidor.
      </p>
    </aside>
  )
}
