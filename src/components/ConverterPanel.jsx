import { useEffect, useState } from 'react'
import { ArrowLeftRight, Eraser, Info, Sparkles } from 'lucide-react'
import UnitSelect from './UnitSelect.jsx'
import ResultCard from './ResultCard.jsx'
import { PALETAS } from '../data/units.js'

const DECIMALES = [0, 2, 4, 6]

/** Panel central: valor, unidades, precisión y resultado en vivo. */
export default function ConverterPanel({
  magnitud,
  origen,
  destino,
  valor,
  onValor,
  onOrigen,
  onDestino,
  onSwap,
  giros,
  decimales,
  onDecimales,
  conversion,
  valorParseado,
  onGuardar,
  onCopiar,
  pulso,
  errorPulse,
  inputRef,
}) {
  const p = PALETAS[magnitud.color]
  const [sacudir, setSacudir] = useState(false)

  useEffect(() => {
    if (!errorPulse) return
    setSacudir(true)
    const t = setTimeout(() => setSacudir(false), 450)
    return () => clearTimeout(t)
  }, [errorPulse])

  const rapidos =
    magnitud.id === 'temperatura' ? [0, 25, 37, 100] : [1, 10, 100, 1000]

  const invalido = !conversion.ok && valor.trim() !== ''

  return (
    <section className="glass animate-fade-up rounded-3xl p-5 sm:p-6" style={{ animationDelay: '120ms' }}>
      {/* Encabezado del panel */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold tx1">{magnitud.nombre}</h2>
          <p className="mt-0.5 text-xs tx3">{magnitud.descripcion}</p>
        </div>
        <span className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${p.fondo} ${p.texto}`}>
          {origen.simbolo} → {destino.simbolo}
        </span>
      </div>

      {/* Valor a convertir */}
      <div className={sacudir ? 'animate-shake' : ''}>
        <label htmlFor="valor" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] tx3">
          2 · Valor a convertir
        </label>
        <div
          className={`flex items-center gap-3 rounded-xl border field px-4 py-3 transition-all focus-within:border-cyan-500/50 focus-within:ring-2 focus-within:ring-cyan-400/20 ${
            invalido ? 'border-rose-500/60' : 'borde'
          }`}
        >
          <input
            ref={inputRef}
            id="valor"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            value={valor}
            onChange={(e) => onValor(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                onGuardar()
              }
            }}
            placeholder="Ej.: 25,5"
            aria-invalid={invalido}
            aria-describedby="ayuda-valor"
            className="tabular w-full bg-transparent font-display text-3xl font-semibold tracking-tight tx1 outline-none placeholder:tx3"
          />
          <span className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-sm font-bold ${p.fondo} ${p.texto}`}>
            {origen.simbolo}
          </span>
        </div>
        <p id="ayuda-valor" className="mt-1.5 flex items-center gap-1.5 text-[11px] tx3">
          <Info size={12} />
          Acepta coma o punto decimal (25,5 o 25.5) y notación científica (1e3).
        </p>

        {/* Valores rápidos */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wide tx3">Rápido:</span>
          {rapidos.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                onValor(String(n))
                inputRef.current?.focus()
              }}
              className={`tabular rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all hover:-translate-y-0.5 ${
                valor === String(n)
                  ? `${p.borde} ${p.fondo} ${p.texto}`
                  : 'borde field tx2 hover:tx1'
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onValor('')
              inputRef.current?.focus()
            }}
            className="ml-auto flex items-center gap-1 rounded-lg border borde field px-2.5 py-1 text-xs tx3 transition-colors hover:text-rose-500"
            title="Limpiar valor"
          >
            <Eraser size={12} />
            Limpiar
          </button>
        </div>
      </div>

      {/* Unidades origen / destino con intercambio */}
      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-3">
        <UnitSelect
          etiqueta="3 · De"
          unidades={magnitud.unidades}
          valor={origen.id}
          onCambiar={onOrigen}
          colorTexto={p.texto}
        />
        <button
          type="button"
          onClick={onSwap}
          aria-label="Intercambiar unidades"
          title="Intercambiar unidades"
          className={`mb-0.5 flex h-11 w-11 items-center justify-center rounded-xl border transition-all hover:scale-105 active:scale-95 ${p.borde} ${p.fondo} ${p.texto}`}
        >
          <ArrowLeftRight
            size={17}
            style={{ transform: `rotate(${giros * 180}deg)`, transition: 'transform 0.45s cubic-bezier(0.22,1,0.36,1)' }}
          />
        </button>
        <UnitSelect
          etiqueta="4 · A"
          unidades={magnitud.unidades}
          valor={destino.id}
          onCambiar={onDestino}
          colorTexto={p.texto}
        />
      </div>

      {/* Precisión */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] tx3">Decimales</span>
        <div className="flex rounded-lg border borde field p-0.5">
          {DECIMALES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDecimales(d)}
              aria-pressed={decimales === d}
              className={`tabular rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                decimales === d ? `${p.fondo} ${p.texto}` : 'tx3 hover:tx1'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <span className="ml-auto hidden items-center gap-1 text-[10px] tx3 sm:flex">
          <Sparkles size={11} className={p.texto} />
          conversión instantánea
        </span>
      </div>

      {/* Resultado */}
      <div className="mt-5">
        <ResultCard
          magnitud={magnitud}
          origen={origen}
          destino={destino}
          conversion={conversion}
          valorParseado={valorParseado}
          decimales={decimales}
          onCopiar={onCopiar}
          onGuardar={onGuardar}
          pulso={pulso}
          esVacio={valor.trim() === ''}
        />
      </div>
    </section>
  )
}
