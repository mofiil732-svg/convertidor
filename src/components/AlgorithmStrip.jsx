import { AlertTriangle, CheckCircle2, CircleDashed, Cpu, Keyboard, LogOut } from 'lucide-react'
import { PALETAS } from '../data/units.js'
import { formatearResultado } from '../lib/convert.js'

/**
 * Representación visual del algoritmo del taller, en vivo:
 * Entrada → Validación → Proceso → Salida. Cada paso se ilumina
 * según el estado real de la conversión actual.
 */
export default function AlgorithmStrip({ magnitud, conversion, valor, destino, decimales }) {
  const p = PALETAS[magnitud.color]
  const hayValor = valor.trim() !== ''
  const ok = conversion.ok

  const pasos = [
    {
      nombre: 'Entrada',
      icono: Keyboard,
      estado: hayValor ? 'listo' : 'espera',
      detalle: hayValor ? `valor = ${valor.trim()}` : 'esperando valor…',
    },
    {
      nombre: 'Validación',
      icono: ok ? CheckCircle2 : hayValor ? AlertTriangle : CircleDashed,
      estado: ok ? 'listo' : hayValor ? 'error' : 'espera',
      detalle: ok ? 'dato numérico válido' : hayValor ? conversion.error : 'sin datos que validar',
    },
    {
      nombre: 'Proceso',
      icono: Cpu,
      estado: ok ? 'listo' : 'espera',
      detalle: ok
        ? magnitud.id === 'temperatura'
          ? 'fórmula específica'
          : 'factor de conversión'
        : 'en espera',
    },
    {
      nombre: 'Salida',
      icono: LogOut,
      estado: ok ? 'listo' : 'espera',
      detalle: ok ? `${formatearResultado(conversion.resultado, decimales)} ${destino.simbolo}` : '—',
    },
  ]

  const colorEstado = (e) =>
    e === 'listo' ? p.texto : e === 'error' ? 'text-rose-500' : 'tx3'
  const fondoEstado = (e) =>
    e === 'listo' ? p.fondo : e === 'error' ? 'bg-rose-500/10' : 'field'

  return (
    <section className="glass animate-fade-up rounded-3xl p-5" style={{ animationDelay: '200ms' }}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] tx3">
          El algoritmo, paso a paso
        </h3>
        <span className="text-[10px] tx3">se actualiza en vivo</span>
      </div>

      <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {pasos.map((paso, i) => {
          const Icono = paso.icono
          return (
            <li key={paso.nombre} className="relative">
              {/* conector entre pasos (solo escritorio) */}
              {i < pasos.length - 1 && (
                <span
                  className={`absolute right-[-9px] top-5 hidden h-px w-3 lg:block ${
                    paso.estado === 'listo' ? p.punto : 'bg-slate-500/30'
                  }`}
                />
              )}
              <div className={`rounded-xl border p-3 transition-all duration-300 ${
                paso.estado === 'listo' ? `${p.borde} ${p.fondo}` : paso.estado === 'error' ? 'border-rose-500/40 bg-rose-500/5' : 'borde field'
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${fondoEstado(paso.estado)} ${colorEstado(paso.estado)}`}>
                    <Icono size={14} />
                  </span>
                  <span className="text-xs font-semibold tx1">
                    {i + 1}. {paso.nombre}
                  </span>
                </div>
                <p className={`mt-2 truncate font-mono text-[10px] ${colorEstado(paso.estado)}`} title={paso.detalle}>
                  {paso.detalle}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
