import { useEffect, useMemo, useRef, useState } from 'react'
import { GraduationCap, Sparkles } from 'lucide-react'
import Header from './components/Header.jsx'
import MagnitudeSelector from './components/MagnitudeSelector.jsx'
import ConverterPanel from './components/ConverterPanel.jsx'
import AlgorithmStrip from './components/AlgorithmStrip.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'
import EquivalenceModal from './components/EquivalenceModal.jsx'
import Toast from './components/Toast.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { DEFAULTS, getMagnitud, getUnidad, MAGNITUDES } from './data/units.js'
import { convertir, formatearResultado, parseValor } from './lib/convert.js'

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = texto
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

/** Fondo decorativo: rejilla + orbes de color que flotan. */
function Fondo() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -left-32 -top-32 h-96 w-96 animate-float rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="absolute -right-24 top-1/3 h-80 w-80 animate-float rounded-full bg-indigo-500/15 blur-3xl" style={{ animationDelay: '-3s' }} />
      <div className="absolute -bottom-24 left-1/3 h-72 w-72 animate-float rounded-full bg-violet-500/10 blur-3xl" style={{ animationDelay: '-5s' }} />
    </div>
  )
}

export default function App() {
  const [tema, setTema] = useLocalStorage('convertidor:tema', 'dark')
  const [magnitudId, setMagnitudId] = useLocalStorage('convertidor:magnitud', 'longitud')
  const [unidades, setUnidades] = useLocalStorage('convertidor:unidades', DEFAULTS)
  const [decimales, setDecimales] = useLocalStorage('convertidor:decimales', 4)
  const [historial, setHistorial] = useLocalStorage('convertidor:historial', [])
  const [valor, setValor] = useState('1')
  const [modalTabla, setModalTabla] = useState(false)
  const [toast, setToast] = useState(null)
  const [pulso, setPulso] = useState(0)
  const [errorPulse, setErrorPulse] = useState(0)
  const [giros, setGiros] = useState(0)
  const inputRef = useRef(null)
  const panelRef = useRef(null)

  // Aplicar el tema al documento
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'dark')
  }, [tema])

  const magnitud = getMagnitud(magnitudId) ?? MAGNITUDES[0]
  const par = unidades[magnitud.id] ?? DEFAULTS[magnitud.id]
  const origen = getUnidad(magnitud.id, par.origen) ?? magnitud.unidades[0]
  const destino = getUnidad(magnitud.id, par.destino) ?? magnitud.unidades[1]

  const conversion = useMemo(
    () => convertir({ magnitudId: magnitud.id, valor, origenId: origen.id, destinoId: destino.id }),
    [magnitud.id, valor, origen.id, destino.id],
  )
  const valorParseado = parseValor(valor).valor ?? NaN

  const notificar = (msg) => setToast(msg)

  const fijarUnidades = (patch) =>
    setUnidades((prev) => ({ ...prev, [magnitud.id]: { ...par, ...patch } }))

  const intercambiar = () => {
    fijarUnidades({ origen: destino.id, destino: origen.id })
    setGiros((g) => g + 1)
  }

  const guardar = () => {
    if (!conversion.ok) {
      setErrorPulse((n) => n + 1)
      inputRef.current?.focus()
      return
    }
    const entrada = {
      id: uid(),
      magnitudId: magnitud.id,
      origenId: origen.id,
      destinoId: destino.id,
      valor: valorParseado,
      resultado: conversion.resultado,
      decimales,
      ts: Date.now(),
    }
    setHistorial((prev) => [entrada, ...prev].slice(0, 15))
    setPulso((n) => n + 1)
  }

  const copiar = async () => {
    const texto = `${formatearResultado(conversion.resultado, decimales)} ${destino.simbolo}`
    const ok = await copiarTexto(texto)
    notificar(ok ? 'Resultado copiado al portapapeles' : 'No se pudo copiar')
    return ok
  }

  const restaurar = (h) => {
    setMagnitudId(h.magnitudId)
    setUnidades((prev) => ({
      ...prev,
      [h.magnitudId]: { origen: h.origenId, destino: h.destinoId },
    }))
    setValor(String(h.valor))
    setDecimales(h.decimales ?? 4)
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative min-h-screen">
      <Fondo />
      <Header
        tema={tema}
        onTema={() => setTema((t) => (t === 'dark' ? 'light' : 'dark'))}
        onTabla={() => setModalTabla(true)}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 sm:px-6">
        {/* Presentación */}
        <section className="animate-fade-up text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border borde field px-3 py-1 text-[11px] font-medium tx2">
            <GraduationCap size={13} className="text-cyan-500" />
            Física aplicada al ADSO · Actividad 3.3.1
          </span>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight tx1 sm:text-4xl">
            Convierte magnitudes físicas <span className="text-gradient">al instante</span>
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed tx2">
            Longitud, área, volumen, masa, tiempo y temperatura — con unidades del
            Sistema Internacional e imperiales, validación en vivo e historial.
          </p>
        </section>

        <MagnitudeSelector activa={magnitud.id} onSeleccionar={setMagnitudId} />

        <div ref={panelRef} className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <ConverterPanel
            magnitud={magnitud}
            origen={origen}
            destino={destino}
            valor={valor}
            onValor={setValor}
            onOrigen={(id) => fijarUnidades({ origen: id })}
            onDestino={(id) => fijarUnidades({ destino: id })}
            onSwap={intercambiar}
            giros={giros}
            decimales={decimales}
            onDecimales={setDecimales}
            conversion={conversion}
            valorParseado={valorParseado}
            onGuardar={guardar}
            onCopiar={copiar}
            pulso={pulso}
            errorPulse={errorPulse}
            inputRef={inputRef}
          />
          <HistoryPanel
            historial={historial}
            onRestaurar={restaurar}
            onEliminar={(id) => setHistorial((prev) => prev.filter((h) => h.id !== id))}
            onLimpiar={() => {
              setHistorial([])
              notificar('Historial vaciado')
            }}
          />
        </div>

        <AlgorithmStrip
          magnitud={magnitud}
          conversion={conversion}
          valor={valor}
          destino={destino}
          decimales={decimales}
        />

        {/* Nota educativa sobre temperatura */}
        <section className="glass animate-fade-up flex items-start gap-3 rounded-3xl p-5" style={{ animationDelay: '260ms' }}>
          <Sparkles size={18} className="mt-0.5 shrink-0 text-rose-500" />
          <div className="text-xs leading-relaxed tx2">
            <p className="font-semibold tx1">¿Por qué la temperatura es especial?</p>
            <p className="mt-1">
              A diferencia de las demás magnitudes, no se convierte con un simple factor
              multiplicativo. Usa fórmulas específicas:{' '}
              <code className="rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-[11px] text-rose-600 dark:text-rose-300">°F = (°C × 9/5) + 32</code>{' '}
              y{' '}
              <code className="rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-[11px] text-rose-600 dark:text-rose-300">K = °C + 273,15</code>.
              Además, ninguna temperatura puede estar bajo el cero absoluto (−273,15 °C).
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t borde py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-[11px] tx3 sm:flex-row sm:px-6 sm:text-left">
          <p>Convertidor de magnitudes físicas · Taller 3.3.1 · Física aplicada al ADSO</p>
          <p>React + Vite + Tailwind CSS · datos guardados localmente</p>
        </div>
      </footer>

      <EquivalenceModal
        abierto={modalTabla}
        onCerrar={() => setModalTabla(false)}
        magnitudInicial={magnitud.id}
      />
      <Toast mensaje={toast} onCerrar={() => setToast(null)} />
    </div>
  )
}
