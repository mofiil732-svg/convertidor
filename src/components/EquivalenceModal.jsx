import { useEffect, useRef, useState } from 'react'
import { Table2, X } from 'lucide-react'
import { MAGNITUDES, PALETAS } from '../data/units.js'
import { formatearResultado } from '../lib/convert.js'
import { IconoMagnitud } from './Icons.jsx'

/**
 * Tabla de magnitudes, unidades y factores del taller.
 * Sirve como referencia y como producto entregable #2.
 */
export default function EquivalenceModal({ abierto, onCerrar, magnitudInicial }) {
  const [activa, setActiva] = useState(magnitudInicial)
  const cerrarRef = useRef(null)

  useEffect(() => {
    if (abierto) setActiva(magnitudInicial)
  }, [abierto, magnitudInicial])

  useEffect(() => {
    if (!abierto) return
    const tecla = (e) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => cerrarRef.current?.focus())
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [abierto, onCerrar])

  if (!abierto) return null

  const m = MAGNITUDES.find((x) => x.id === activa) ?? MAGNITUDES[0]
  const p = PALETAS[m.color]

  const equivalencia = (u) => {
    if (m.id === 'temperatura') return u.formula ?? '°C (unidad base)'
    return `1 ${u.simbolo} = ${formatearResultado(u.factor, 8)} ${m.base.match(/\(([^)]+)\)/)?.[1] ?? ''}`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Tabla de unidades y factores">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm dark:bg-black/60" onClick={onCerrar} />

      <div className="glass relative z-10 flex max-h-[86vh] w-full max-w-3xl animate-pop flex-col overflow-hidden rounded-3xl">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b borde px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white">
              <Table2 size={18} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tx1">Tabla de unidades y factores</h2>
              <p className="text-xs tx3">Magnitudes · unidades SI e imperiales · equivalencias</p>
            </div>
          </div>
          <button
            ref={cerrarRef}
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar tabla"
            className="flex h-9 w-9 items-center justify-center rounded-xl border borde field tx2 transition-colors hover:tx1"
          >
            <X size={16} />
          </button>
        </div>

        {/* Pestañas de magnitudes */}
        <div className="flex gap-1.5 overflow-x-auto border-b borde px-6 py-3">
          {MAGNITUDES.map((mag) => {
            const pm = PALETAS[mag.color]
            const esActiva = mag.id === activa
            return (
              <button
                key={mag.id}
                type="button"
                onClick={() => setActiva(mag.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  esActiva ? `${pm.fondo} ${pm.texto}` : 'tx3 hover:tx1'
                }`}
              >
                <IconoMagnitud id={mag.id} size={13} />
                {mag.nombre}
              </button>
            )
          })}
        </div>

        {/* Tabla */}
        <div className="overflow-y-auto px-6 py-4">
          <p className="mb-3 text-xs tx3">
            Unidad base: <span className={`font-mono font-bold ${p.texto}`}>{m.base}</span>
            {m.id === 'temperatura' && ' · la temperatura usa fórmulas, no factores multiplicativos.'}
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b borde text-left text-[10px] uppercase tracking-wider tx3">
                <th className="py-2 pr-3 font-semibold">Unidad</th>
                <th className="py-2 pr-3 font-semibold">Símbolo</th>
                <th className="py-2 pr-3 font-semibold">Sistema</th>
                <th className="py-2 font-semibold">Equivalencia / factor</th>
              </tr>
            </thead>
            <tbody>
              {m.unidades.map((u) => (
                <tr key={u.id} className="border-b borde transition-colors hover:bg-cyan-500/5">
                  <td className="py-2.5 pr-3 font-medium tx1">{u.nombre}</td>
                  <td className={`py-2.5 pr-3 font-mono text-xs font-bold ${p.texto}`}>{u.simbolo}</td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-md bg-slate-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide tx2">
                      {u.sistema}
                    </span>
                  </td>
                  <td className="py-2.5 font-mono text-xs tx2">{equivalencia(u)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
