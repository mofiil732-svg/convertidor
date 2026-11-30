# Convertidor de Magnitudes Físicas

Aplicación del **Taller 3.3.1 · Física aplicada al Análisis y Desarrollo de Software (ADSO)**.
Convierte las seis magnitudes físicas entre unidades del Sistema Internacional (SI) e
imperiales, con validación de datos y fórmulas específicas para temperatura.

El proyecto combina **dos implementaciones que conviven**:

| Capa | Stack | Comando | Puerto |
|---|---|---|---|
| 🎨 **Interfaz React** (principal) | React 19 + Vite + Tailwind CSS 4 | `npm run dev` | 5173 |
| ⚙️ **API Express** (backend) | Express 4 + página HTML de prueba | `npm start` | 3000 |

Ambas comparten el mismo dominio (6 magnitudes, unidades SI/imperiales, validación y
cero absoluto) y cada una tiene su propia suite de pruebas.

---

## ✨ Características

- **6 magnitudes**: longitud, área, volumen, masa, tiempo y temperatura.
- **Unidades SI e imperiales** con símbolos y factores exactos.
- **Conversión en vivo** (React) con animación de conteo; **API REST** (Express).
- **Validación**: no numéricos, unidades incompatibles, opciones inválidas y
  temperaturas bajo el cero absoluto (−273,15 °C / 0 K).
- **Temperatura con fórmulas específicas** (no factores multiplicativos):
  `°F = (°C × 9/5) + 32`, `K = °C + 273,15`.
- **Historial persistente** (React, `localStorage`) y **repeticiones sin reiniciar** (API stateless).
- **Tabla de unidades y factores** integrada en la UI.
- **Tema claro/oscuro**, diseño responsive y accesible.
- Acepta **coma o punto decimal** (formato `es-CO`).

## 🚀 Puesta en marcha

Requisitos: **Node.js 20+**.

```bash
npm install        # instalar dependencias (frontend + backend)

npm run dev        # 🎨 Interfaz React  → http://localhost:5173
npm start          # ⚙️  API Express    → http://localhost:3000
npm run dev:api    # ⚙️  API con recarga automática (node --watch)

npm test           # ✅ ambas suites (React + Express)
npm run build      # compilación de producción de la UI (dist/)
```

## 🗂️ Estructura

```
├── src/
│   ├── App.jsx, main.jsx, index.css   # 🎨 Interfaz React
│   ├── components/                    # 🎨 Componentes de UI
│   ├── data/units.js                  # 🎨 Catálogo de unidades (UI)
│   ├── lib/convert.js                 # 🎨 Motor de conversión (UI)
│   ├── hooks/                         # 🎨 Animación y persistencia
│   ├── units.js                       # ⚙️ Catálogo de unidades (API)
│   ├── converter.js                   # ⚙️ Lógica pura: conversión + validación
│   └── app.js                         # ⚙️ Servidor Express (API + estáticos)
├── public/index.html                  # ⚙️ Página de prueba de la API
├── test/
│   ├── convert.test.js                # 🎨 Pruebas del motor React
│   └── converter.test.js              # ⚙️ Pruebas del motor Express
└── docs/
    ├── algoritmo.md                   # Diseño del algoritmo (etapas 1–7)
    └── taller-3.3.1-magnitudes-y-unidades.pdf
```

## ⚙️ API Express

### `GET /api/magnitudes`
Devuelve el menú completo (las 6 magnitudes y sus unidades).

### `POST /api/convert`

```json
{ "magnitud": "longitud", "valor": 12.5, "origen": "km", "destino": "mi" }
```

Respuesta:

```json
{
  "ok": true,
  "resultado": 7.767139905,
  "simbolo": "mi",
  "texto": "7.767139905 mi",
  "formula": "12.5 × 1000 ÷ 1609.344"
}
```

También vía query string (para probar en el navegador):

```
GET /api/convert?magnitud=temperatura&valor=100&origen=C&destino=F
```

### Errores (HTTP 400)

| Código | Causa |
|---|---|
| `INVALID_MAGNITUDE` | Magnitud fuera de las seis opciones |
| `INVALID_VALUE` | Dato no numérico / vacío |
| `INVALID_UNIT` | Unidad desconocida o incompatible |
| `BELOW_ABSOLUTE_ZERO` | Temperatura por debajo de 0 K |
| `INVALID_JSON` | Cuerpo de la petición con JSON mal formado |

## 🧮 Lógica de conversión

- **Longitud, área, volumen, masa, tiempo:**
  `resultado = valor × factor_origen ÷ factor_destino`
- **Temperatura** (fórmulas específicas, no un factor simple):
  - `°F = (°C × 9/5) + 32`
  - `K = °C + 273,15`
  - Se valida que ninguna temperatura esté bajo el **cero absoluto**.

## Relación con los entregables del taller

| Producto | Dónde se cumple |
|---|---|
| Tabla de magnitudes/unidades/factores | Modal «Tabla de unidades» (React) + `src/units.js` |
| Análisis y solución | `docs/algoritmo.md` + `src/converter.js` |
| Menú, entradas, proceso, salida | `MagnitudeSelector`, `ConverterPanel`, `AlgorithmStrip` |
| Diagrama de flujo equivalente | `AlgorithmStrip.jsx` (en vivo) + `docs/algoritmo.md` |
| Prototipo funcional | Interfaz React **y** API Express |

## ️ Stack

- **React 19 + Vite + Tailwind CSS 4** — interfaz declarativa, temas y animaciones
- **Express 4** — API REST stateless
- **lucide-react** — iconografía · **@fontsource** — tipografías locales
- **node:test** — pruebas sin dependencias extra (30 casos en total)
