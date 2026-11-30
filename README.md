# Convertidor de Magnitudes Físicas

Aplicación web construida con **React + Vite + Tailwind CSS** para el
**Taller 3.3.1 · Física aplicada al Análisis y Desarrollo de Software (ADSO)**.

Convierte las seis magnitudes físicas del taller entre unidades del Sistema
Internacional (SI) e imperiales, con validación de datos en vivo, fórmulas
específicas para temperatura e historial persistente.

![Estado](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-8-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8)

---

## ✨ Características

- **6 magnitudes**: longitud, área, volumen, masa, tiempo y temperatura.
- **Unidades SI e imperiales** con símbolos y factores de conversión exactos.
- **Conversión en vivo**: el resultado se actualiza mientras escribes, con
  animación de conteo (count-up).
- **Validación de datos**: rechaza valores no numéricos, unidades incompatibles,
  opciones inválidas y temperaturas bajo el cero absoluto.
- **Temperatura con fórmulas específicas** (no factores multiplicativos):
  `°F = (°C × 9/5) + 32`, `K = °C + 273,15`.
- **Intercambio de unidades** con un clic (botón ⇄ animado).
- **Historial persistente** en `localStorage`: restaurar, eliminar y vaciar.
- **Precisión configurable** (0, 2, 4 o 6 decimales) y localización `es-CO`
  (acepta coma o punto decimal).
- **Tabla de unidades y factores** integrada (producto entregable del taller).
- **Algoritmo en vivo**: franja visual Entrada → Validación → Proceso → Salida.
- **Tema claro/oscuro** con persistencia.
- **Diseño responsive** y accesible (navegación por teclado, `aria-live`,
  respeto a `prefers-reduced-motion`).

## 🚀 Puesta en marcha

Requisitos: **Node.js 20+**.

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # compilación de producción (carpeta dist/)
npm run preview  # previsualizar la compilación
npm test         # pruebas del motor de conversión (10 casos)
```

## 🗂️ Estructura

```
src/
├── App.jsx                    # Composición principal y estado global
├── main.jsx                   # Punto de entrada
├── index.css                  # Sistema de diseño (temas, utilidades, animaciones)
├── data/
│   └── units.js               # Catálogo de magnitudes, unidades y factores
├── lib/
│   └── convert.js             # Motor de conversión + validación + formato
├── hooks/
│   ├── useAnimatedNumber.js   # Animación count-up del resultado
│   └── useLocalStorage.js     # Persistencia en el navegador
└── components/
    ├── Header.jsx             # Barra superior (tema, tabla)
    ├── MagnitudeSelector.jsx  # Menú de las 6 magnitudes
    ├── ConverterPanel.jsx     # Valor, unidades, precisión
    ├── UnitSelect.jsx         # Selector de unidad con búsqueda
    ├── ResultCard.jsx         # Resultado animado + acciones
    ├── AlgorithmStrip.jsx     # Algoritmo paso a paso en vivo
    ├── HistoryPanel.jsx       # Historial persistente
    ├── EquivalenceModal.jsx   # Tabla de unidades y factores
    ├── Toast.jsx              # Notificaciones
    └── Icons.jsx              # Iconos por magnitud
test/
└── convert.test.js            # Pruebas del motor (node:test)
docs/
└── taller-3.3.1-magnitudes-y-unidades.pdf
```

##  Relación con los entregables del taller

| Producto del taller | Dónde se cumple |
|---|---|
| 2. Tabla de magnitudes, unidades y factores | Botón **«Tabla de unidades»** (modal) y `src/data/units.js` |
| 3. Análisis del problema y solución | Sección de presentación + `src/lib/convert.js` |
| 4. Diseño del menú, variables, entradas, proceso y salida | `MagnitudeSelector` (menú), `ConverterPanel` (entradas), franja **«El algoritmo, paso a paso»** |
| 5. Diagrama de flujo / representación equivalente | `AlgorithmStrip.jsx` (Entrada → Validación → Proceso → Salida, en vivo) |
| 6. Prototipo funcional | Esta aplicación |

### Consideración especial: temperatura

Las conversiones de temperatura **no** usan un factor multiplicativo. El motor
convierte primero a Celsius (unidad base) y luego aplica la fórmula de destino:

- `°F = (°C × 9/5) + 32`
- `K = °C + 273,15`

Además, valida que ninguna temperatura esté bajo el **cero absoluto** (−273,15 °C).

## 🧪 Pruebas

El motor de conversión incluye 10 pruebas con `node:test` que cubren parseo,
conversiones lineales, fórmulas de temperatura, cero absoluto, unidades
incompatibles y formato `es-CO`.

```bash
npm test
```

## 🛠️ Stack

- **React 19** — interfaz declarativa por componentes
- **Vite 8** — desarrollo y compilación ultrarrápidos
- **Tailwind CSS 4** — sistema de diseño con temas claro/oscuro
- **lucide-react** — iconografía
- **@fontsource** — tipografías Space Grotesk e Inter (locales, sin CDN)
