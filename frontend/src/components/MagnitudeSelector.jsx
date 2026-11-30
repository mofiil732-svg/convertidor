import { MAGNITUDES, PALETAS } from '../data/units.js'
import { IconoMagnitud } from './Icons.jsx'

/** Menú principal: las 6 magnitudes del taller como tarjetas seleccionables. */
export default function MagnitudeSelector({ activa, onSeleccionar }) {
  return (
    <section aria-label="Seleccionar magnitud física">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] tx3">
          1 · Elige la magnitud
        </h2>
        <span className="hidden text-xs tx3 sm:block">SI · Imperial · Común</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {MAGNITUDES.map((m, i) => {
          const p = PALETAS[m.color]
          const esActiva = m.id === activa
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSeleccionar(m.id)}
              aria-pressed={esActiva}
              style={{ animationDelay: `${i * 55}ms` }}
              className={`group relative animate-fade-up overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-300
                ${
                  esActiva
                    ? `${p.borde} ${p.fondo} shadow-lg ${p.sombra} -translate-y-0.5`
                    : 'borde glass hover:-translate-y-0.5 hover:border-slate-400/40'
                }`}
            >
              {/* halo de color al activarse */}
              <div
                className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${p.gradiente} blur-xl transition-opacity duration-500 ${
                  esActiva ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                }`}
              />
              <div
                className={`relative mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  esActiva ? `${p.fondo} ${p.texto}` : 'field tx2 group-hover:tx1'
                }`}
              >
                <IconoMagnitud id={m.id} size={18} />
              </div>
              <p className={`relative font-display text-sm font-semibold ${esActiva ? 'tx1' : 'tx1'}`}>
                {m.nombre}
              </p>
              <p className="relative mt-0.5 text-[11px] tx3">
                {m.unidades.length} unidades
              </p>
              {esActiva && (
                <span className={`absolute right-3 top-3 h-1.5 w-1.5 rounded-full ${p.punto} animate-pulse`} />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
