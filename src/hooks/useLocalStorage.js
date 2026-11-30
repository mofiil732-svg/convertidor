import { useEffect, useState } from 'react'

/** Estado sincronizado con localStorage (historial, tema, última magnitud). */
export function useLocalStorage(clave, inicial) {
  const [valor, setValor] = useState(() => {
    try {
      const guardado = localStorage.getItem(clave)
      return guardado !== null ? JSON.parse(guardado) : inicial
    } catch {
      return inicial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor))
    } catch {
      /* almacenamiento no disponible: la app sigue funcionando */
    }
  }, [clave, valor])

  return [valor, setValor]
}
