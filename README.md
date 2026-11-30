# convertidor

Convertidor de unidades físicas — **Física aplicada al ADSO**
Construido con **Express.js** (lógica de conversión + API REST + interfaz web).

## Magnitudes soportadas

| # | Magnitud    | Unidades                                             |
|---|-------------|------------------------------------------------------|
| 1 | Longitud    | km, m, cm, mm, mi, yd, ft, in                        |
| 2 | Área        | km², ha, m², cm², yd², ft², acre, in²                 |
| 3 | Volumen     | m³, L, mL, cm³, gal, ft³, in³                         |
| 4 | Masa        | t, kg, g, mg, lb, oz                                 |
| 5 | Tiempo      | sem, d, h, min, s, ms                                |
| 6 | Temperatura | °C, °F, K *(fórmulas específicas, no factor simple)* |

## Estructura

```
├── docs/algoritmo.md      ← Diseño del algoritmo (etapas 1–7 del taller)
├── public/index.html      ← Interfaz web de prueba
├── src/
│   ├── units.js           ← Definición de magnitudes, unidades y factores
│   ├── converter.js       ← Lógica pura: conversión + validación
│   └── app.js             ← Servidor Express (API + estáticos)
└── test/converter.test.js ← Pruebas con node:test
```

## Puesta en marcha

```bash
npm install
npm start          # http://localhost:3000
npm test           # ejecuta la suite de pruebas
```

## API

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

También disponible vía query string para probar en el navegador:

```
GET /api/convert?magnitud=temperatura&valor=100&origen=C&destino=F
```

### Errores (HTTP 400)

| Código                   | Causa                                   |
|--------------------------|-----------------------------------------|
| `INVALID_MAGNITUDE`      | Magnitud fuera de las seis opciones     |
| `INVALID_VALUE`          | Dato no numérico / vacío                |
| `INVALID_UNIT`           | Unidad desconocida o incompatible       |
| `BELOW_ABSOLUTE_ZERO`    | Temperatura por debajo de 0 K           |

## Lógica de conversión

- **Longitud, área, volumen, masa, tiempo:**
  `resultado = valor × factor_origen ÷ factor_destino`
- **Temperatura** (fórmulas específicas):
  - `°F = (°C × 9/5) + 32`
  - `K = °C + 273,15`
  - Se valida el cero absoluto (0 K = −273,15 °C).

El diseño completo del algoritmo (análisis, entradas, menú, proceso,
validación, salidas/repetición y consideración especial) está en
[`docs/algoritmo.md`](docs/algoritmo.md).
