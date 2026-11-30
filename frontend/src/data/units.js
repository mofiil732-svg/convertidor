/**
 * Catálogo de magnitudes físicas y unidades.
 * Cubre la tabla del taller: magnitud → unidades → equivalencias/factores.
 *
 * Cada unidad define `toBase(value)` y `fromBase(value)` para convertir
 * hacia/desde la unidad base de su magnitud. En la mayoría basta un factor
 * multiplicativo; la temperatura usa fórmulas específicas (no un factor).
 */

const linear = (factor) => ({
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
  factor,
})

export const MAGNITUDES = [
  {
    id: 'longitud',
    nombre: 'Longitud',
    icono: 'Ruler',
    base: 'metro (m)',
    descripcion: 'Distancia: cables, altura de racks, espacios de trabajo.',
    color: 'cyan',
    unidades: [
      { id: 'km', nombre: 'Kilómetro', simbolo: 'km', sistema: 'SI', ...linear(1000) },
      { id: 'm', nombre: 'Metro', simbolo: 'm', sistema: 'SI', ...linear(1) },
      { id: 'cm', nombre: 'Centímetro', simbolo: 'cm', sistema: 'SI', ...linear(0.01) },
      { id: 'mm', nombre: 'Milímetro', simbolo: 'mm', sistema: 'SI', ...linear(0.001) },
      { id: 'mi', nombre: 'Milla', simbolo: 'mi', sistema: 'Imperial', ...linear(1609.344) },
      { id: 'yd', nombre: 'Yarda', simbolo: 'yd', sistema: 'Imperial', ...linear(0.9144) },
      { id: 'ft', nombre: 'Pie', simbolo: 'ft', sistema: 'Imperial', ...linear(0.3048) },
      { id: 'in', nombre: 'Pulgada', simbolo: 'in', sistema: 'Imperial', ...linear(0.0254) },
    ],
  },
  {
    id: 'area',
    nombre: 'Área',
    icono: 'Square',
    base: 'metro cuadrado (m²)',
    descripcion: 'Superficie: pisos técnicos, cuartos de servidores.',
    color: 'violet',
    unidades: [
      { id: 'km2', nombre: 'Kilómetro cuadrado', simbolo: 'km²', sistema: 'SI', ...linear(1e6) },
      { id: 'm2', nombre: 'Metro cuadrado', simbolo: 'm²', sistema: 'SI', ...linear(1) },
      { id: 'cm2', nombre: 'Centímetro cuadrado', simbolo: 'cm²', sistema: 'SI', ...linear(1e-4) },
      { id: 'ha', nombre: 'Hectárea', simbolo: 'ha', sistema: 'SI', ...linear(1e4) },
      { id: 'ft2', nombre: 'Pie cuadrado', simbolo: 'ft²', sistema: 'Imperial', ...linear(0.09290304) },
      { id: 'in2', nombre: 'Pulgada cuadrada', simbolo: 'in²', sistema: 'Imperial', ...linear(0.00064516) },
      { id: 'ac', nombre: 'Acre', simbolo: 'ac', sistema: 'Imperial', ...linear(4046.8564224) },
    ],
  },
  {
    id: 'volumen',
    nombre: 'Volumen',
    icono: 'Box',
    base: 'metro cúbico (m³)',
    descripcion: 'Espacio: gabinetes, cajas, capacidad de empaque.',
    color: 'blue',
    unidades: [
      { id: 'm3', nombre: 'Metro cúbico', simbolo: 'm³', sistema: 'SI', ...linear(1) },
      { id: 'l', nombre: 'Litro', simbolo: 'L', sistema: 'SI', ...linear(0.001) },
      { id: 'ml', nombre: 'Mililitro', simbolo: 'mL', sistema: 'SI', ...linear(1e-6) },
      { id: 'cm3', nombre: 'Centímetro cúbico', simbolo: 'cm³', sistema: 'SI', ...linear(1e-6) },
      { id: 'ft3', nombre: 'Pie cúbico', simbolo: 'ft³', sistema: 'Imperial', ...linear(0.028316846592) },
      { id: 'gal', nombre: 'Galón (US)', simbolo: 'gal', sistema: 'Imperial', ...linear(0.003785411784) },
      { id: 'in3', nombre: 'Pulgada cúbica', simbolo: 'in³', sistema: 'Imperial', ...linear(1.6387064e-5) },
    ],
  },
  {
    id: 'masa',
    nombre: 'Masa',
    icono: 'Weight',
    base: 'kilogramo (kg)',
    descripcion: 'Peso de equipos: servidores, portátiles, UPS.',
    color: 'amber',
    unidades: [
      { id: 't', nombre: 'Tonelada', simbolo: 't', sistema: 'SI', ...linear(1000) },
      { id: 'kg', nombre: 'Kilogramo', simbolo: 'kg', sistema: 'SI', ...linear(1) },
      { id: 'g', nombre: 'Gramo', simbolo: 'g', sistema: 'SI', ...linear(0.001) },
      { id: 'mg', nombre: 'Miligramo', simbolo: 'mg', sistema: 'SI', ...linear(1e-6) },
      { id: 'lb', nombre: 'Libra', simbolo: 'lb', sistema: 'Imperial', ...linear(0.45359237) },
      { id: 'oz', nombre: 'Onza', simbolo: 'oz', sistema: 'Imperial', ...linear(0.028349523125) },
    ],
  },
  {
    id: 'tiempo',
    nombre: 'Tiempo',
    icono: 'Clock',
    base: 'segundo (s)',
    descripcion: 'Duración: uptime, tiempos de respuesta, ciclos.',
    color: 'emerald',
    unidades: [
      { id: 'h', nombre: 'Hora', simbolo: 'h', sistema: 'SI', ...linear(3600) },
      { id: 'min', nombre: 'Minuto', simbolo: 'min', sistema: 'SI', ...linear(60) },
      { id: 's', nombre: 'Segundo', simbolo: 's', sistema: 'SI', ...linear(1) },
      { id: 'ms', nombre: 'Milisegundo', simbolo: 'ms', sistema: 'SI', ...linear(0.001) },
      { id: 'd', nombre: 'Día', simbolo: 'd', sistema: 'Común', ...linear(86400) },
      { id: 'sem', nombre: 'Semana', simbolo: 'sem', sistema: 'Común', ...linear(604800) },
    ],
  },
  {
    id: 'temperatura',
    nombre: 'Temperatura',
    icono: 'Thermometer',
    base: 'grado Celsius (°C)',
    descripcion: 'Térmica: CPUs, cuartos fríos, alertas de sobrecalentamiento.',
    color: 'rose',
    // Fórmulas específicas: NO son factores multiplicativos.
    unidades: [
      {
        id: 'c', nombre: 'Celsius', simbolo: '°C', sistema: 'SI',
        toBase: (v) => v, fromBase: (v) => v,
        formula: '°C (base)',
      },
      {
        id: 'f', nombre: 'Fahrenheit', simbolo: '°F', sistema: 'Imperial',
        toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32,
        formula: '°F = (°C × 9/5) + 32',
      },
      {
        id: 'k', nombre: 'Kelvin', simbolo: 'K', sistema: 'SI',
        toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15,
        formula: 'K = °C + 273,15',
      },
    ],
  },
]

export const getMagnitud = (id) => MAGNITUDES.find((m) => m.id === id)
export const getUnidad = (magnitudId, unidadId) =>
  getMagnitud(magnitudId)?.unidades.find((u) => u.id === unidadId)

/** Paletas por magnitud (clases Tailwind estáticas para que el JIT las detecte). */
export const PALETAS = {
  cyan: {
    texto: 'text-cyan-600 dark:text-cyan-400',
    fondo: 'bg-cyan-500/10',
    borde: 'border-cyan-500/40',
    anillo: 'ring-cyan-400/40',
    gradiente: 'from-cyan-500/20 to-cyan-500/0',
    boton: 'from-cyan-500 to-blue-600',
    sombra: 'shadow-cyan-500/25',
    punto: 'bg-cyan-400',
    hex: '#22d3ee',
  },
  violet: {
    texto: 'text-violet-600 dark:text-violet-400',
    fondo: 'bg-violet-500/10',
    borde: 'border-violet-500/40',
    anillo: 'ring-violet-400/40',
    gradiente: 'from-violet-500/20 to-violet-500/0',
    boton: 'from-violet-500 to-purple-600',
    sombra: 'shadow-violet-500/25',
    punto: 'bg-violet-400',
    hex: '#a78bfa',
  },
  blue: {
    texto: 'text-blue-600 dark:text-blue-400',
    fondo: 'bg-blue-500/10',
    borde: 'border-blue-500/40',
    anillo: 'ring-blue-400/40',
    gradiente: 'from-blue-500/20 to-blue-500/0',
    boton: 'from-blue-500 to-indigo-600',
    sombra: 'shadow-blue-500/25',
    punto: 'bg-blue-400',
    hex: '#60a5fa',
  },
  amber: {
    texto: 'text-amber-600 dark:text-amber-400',
    fondo: 'bg-amber-500/10',
    borde: 'border-amber-500/40',
    anillo: 'ring-amber-400/40',
    gradiente: 'from-amber-500/20 to-amber-500/0',
    boton: 'from-amber-500 to-orange-600',
    sombra: 'shadow-amber-500/25',
    punto: 'bg-amber-400',
    hex: '#fbbf24',
  },
  emerald: {
    texto: 'text-emerald-600 dark:text-emerald-400',
    fondo: 'bg-emerald-500/10',
    borde: 'border-emerald-500/40',
    anillo: 'ring-emerald-400/40',
    gradiente: 'from-emerald-500/20 to-emerald-500/0',
    boton: 'from-emerald-500 to-teal-600',
    sombra: 'shadow-emerald-500/25',
    punto: 'bg-emerald-400',
    hex: '#34d399',
  },
  rose: {
    texto: 'text-rose-600 dark:text-rose-400',
    fondo: 'bg-rose-500/10',
    borde: 'border-rose-500/40',
    anillo: 'ring-rose-400/40',
    gradiente: 'from-rose-500/20 to-rose-500/0',
    boton: 'from-rose-500 to-red-600',
    sombra: 'shadow-rose-500/25',
    punto: 'bg-rose-400',
    hex: '#fb7185',
  },
}

/** Unidades por defecto al elegir cada magnitud (casos del taller). */
export const DEFAULTS = {
  longitud: { origen: 'm', destino: 'ft' },
  area: { origen: 'm2', destino: 'ft2' },
  volumen: { origen: 'l', destino: 'gal' },
  masa: { origen: 'kg', destino: 'lb' },
  tiempo: { origen: 'h', destino: 'min' },
  temperatura: { origen: 'c', destino: 'f' },
}
