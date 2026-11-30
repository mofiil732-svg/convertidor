import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'

const ORDEN_SISTEMA = ['SI', 'Imperial', 'Común']

function BadgeSistema({ sistema }) {
  const estilos = {
    SI: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
    Imperial: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
    Común: 'bg-slate-500/15 text-slate-500 dark:text-slate-300',
  }
  return (
    <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${estilos[sistema] ?? estilos.Común}`}>
      {sistema}
    </span>
  )
}

/**
 * Selector de unidad personalizado: búsqueda, agrupación por sistema,
 * navegación con teclado y cierre al hacer clic fuera.
 */
export default function UnitSelect({ etiqueta, unidades, valor, onCambiar, colorTexto }) {
  const [abierto, setAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [indice, setIndice] = useState(0)
  const raiz = useRef(null)
  const boton = useRef(null)
  const inputBusqueda = useRef(null)
  const lista = useRef(null)

  const seleccionada = unidades.find((u) => u.id === valor) ?? unidades[0]

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    const base = q
      ? unidades.filter(
          (u) =>
            u.nombre.toLowerCase().includes(q) ||
            u.simbolo.toLowerCase().includes(q) ||
            u.sistema.toLowerCase().includes(q),
        )
      : unidades
    return [...base].sort(
      (a, b) => ORDEN_SISTEMA.indexOf(a.sistema) - ORDEN_SISTEMA.indexOf(b.sistema),
    )
  }, [unidades, busqueda])

  // Cerrar al hacer clic fuera
  useEffect(() => {
    if (!abierto) return
    const manejar = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('mousedown', manejar)
    return () => document.removeEventListener('mousedown', manejar)
  }, [abierto])

  // Enfocar la búsqueda al abrir
  useEffect(() => {
    if (abierto) {
      setBusqueda('')
      setIndice(Math.max(0, filtradas.findIndex((u) => u.id === valor)))
      requestAnimationFrame(() => inputBusqueda.current?.focus())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto])

  // Mantener la opción activa visible
  useEffect(() => {
    if (!abierto) return
    lista.current?.children[indice]?.scrollIntoView({ block: 'nearest' })
  }, [indice, abierto])

  const elegir = (u) => {
    onCambiar(u.id)
    setAbierto(false)
    boton.current?.focus()
  }

  const teclas = (e) => {
    if (!abierto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        setAbierto(true)
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setAbierto(false)
      boton.current?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndice((i) => Math.min(filtradas.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndice((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtradas[indice]) elegir(filtradas[indice])
    } else if (e.key === 'Tab') {
      setAbierto(false)
    }
  }

  return (
    <div ref={raiz} className="relative min-w-0" onKeyDown={teclas}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] tx3">
        {etiqueta}
      </span>
      <button
        ref={boton}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        onClick={() => setAbierto((a) => !a)}
        className={`flex w-full items-center gap-2 rounded-xl border field px-3.5 py-3 text-left transition-all hover:border-cyan-500/40 ${
          abierto ? 'border-cyan-500/50 ring-2 ring-cyan-400/20' : 'borde'
        }`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold tx1">
            {seleccionada.nombre}
          </span>
          <span className="block text-[10px] tx3">{seleccionada.sistema}</span>
        </span>
        <span className={`rounded-lg bg-slate-500/10 px-2 py-1 font-mono text-xs font-bold ${colorTexto}`}>
          {seleccionada.simbolo}
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 tx3 transition-transform duration-300 ${abierto ? 'rotate-180' : ''}`}
        />
      </button>

      {abierto && (
        <div className="glass absolute left-0 right-0 top-full z-30 mt-2 animate-pop overflow-hidden rounded-xl">
          <div className="flex items-center gap-2 border-b borde px-3 py-2.5">
            <Search size={14} className="shrink-0 tx3" />
            <input
              ref={inputBusqueda}
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value)
                setIndice(0)
              }}
              placeholder="Buscar unidad…"
              className="w-full bg-transparent text-sm tx1 outline-none placeholder:tx3"
              aria-label={`Buscar en ${etiqueta.toLowerCase()}`}
            />
          </div>
          <ul ref={lista} role="listbox" className="max-h-60 overflow-y-auto p-1.5">
            {filtradas.length === 0 && (
              <li className="px-3 py-4 text-center text-xs tx3">Sin resultados</li>
            )}
            {filtradas.map((u, i) => {
              const activa = u.id === valor
              const enfocada = i === indice
              return (
                <li
                  key={u.id}
                  role="option"
                  aria-selected={activa}
                  onMouseEnter={() => setIndice(i)}
                  onClick={() => elegir(u)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    enfocada ? 'bg-cyan-500/10' : ''
                  }`}
                >
                  <span className={`min-w-0 flex-1 truncate ${activa ? 'font-semibold tx1' : 'tx2'}`}>
                    {u.nombre}
                  </span>
                  <BadgeSistema sistema={u.sistema} />
                  <span className={`w-9 text-right font-mono text-xs font-bold ${colorTexto}`}>
                    {u.simbolo}
                  </span>
                  {activa && <Check size={14} className="shrink-0 text-cyan-500" />}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
