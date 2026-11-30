import { useEffect, useRef, useState } from 'react'

/** Anima la transición entre el valor anterior y el nuevo (count-up). */
export function useAnimatedNumber(valor, duracion = 500) {
  const [mostrado, setMostrado] = useState(valor)
  const anterior = useRef(valor)
  const raf = useRef(null)

  useEffect(() => {
    const desde = anterior.current
    const hasta = valor
    anterior.current = valor

    if (!Number.isFinite(hasta)) {
      setMostrado(hasta)
      return
    }
    if (!Number.isFinite(desde) || desde === hasta) {
      setMostrado(hasta)
      return
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setMostrado(hasta)
      return
    }

    const inicio = performance.now()
    const tick = (ahora) => {
      const t = Math.min(1, (ahora - inicio) / duracion)
      // easeOutCubic para un frenado suave
      const e = 1 - Math.pow(1 - t, 3)
      setMostrado(desde + (hasta - desde) * e)
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [valor, duracion])

  return mostrado
}
