import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'

/** Notificación flotante que se desvanece sola. */
export default function Toast({ mensaje, onCerrar }) {
  useEffect(() => {
    if (!mensaje) return
    const t = setTimeout(onCerrar, 2400)
    return () => clearTimeout(t)
  }, [mensaje, onCerrar])

  if (!mensaje) return null
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 animate-pop"
    >
      <div className="glass flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-medium tx1">
        <CheckCircle2 size={17} className="text-emerald-500" />
        {mensaje}
      </div>
    </div>
  )
}
