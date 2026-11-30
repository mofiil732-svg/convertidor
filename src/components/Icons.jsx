import { Ruler, Square, Box, Weight, Clock, Thermometer } from 'lucide-react'

/** Icono de cada magnitud física. */
export const ICONO_MAGNITUD = {
  longitud: Ruler,
  area: Square,
  volumen: Box,
  masa: Weight,
  tiempo: Clock,
  temperatura: Thermometer,
}

export function IconoMagnitud({ id, size = 20, ...props }) {
  const Icono = ICONO_MAGNITUD[id] ?? Box
  return <Icono size={size} strokeWidth={1.9} {...props} />
}
