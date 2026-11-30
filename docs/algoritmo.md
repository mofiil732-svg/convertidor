# Diseño del algoritmo — Convertidor de unidades físicas

Taller de aprendizaje | Física aplicada al ADSO

---

## 1. Análisis

**Problema.** Los estudiantes necesitan convertir valores entre distintas unidades
de seis magnitudes físicas (longitud, área, volumen, masa, tiempo y temperatura),
pero hacerlo a mano implica recordar factores de conversión y, en el caso de la
temperatura, aplicar fórmulas distintas que no son un simple factor
multiplicativo.

**Solución propuesta.** Una aplicación web construida con **Express.js** que:

- expone una API REST con el menú de magnitudes/unidades y un endpoint de
  conversión;
- contiene un módulo de lógica pura (`src/converter.js`) con los factores,
  las fórmulas y todas las reglas de validación;
- permite realizar conversiones ilimitadas sin reiniciar la herramienta
  (cada petición es independiente: la API es *stateless*).

---

## 2. Entradas

| Entrada        | Descripción                                    | Ejemplo             |
| -------------- | ---------------------------------------------- | ------------------- |
| `magnitud`     | Una de las seis opciones del menú              | `longitud`          |
| `valor`        | Dato numérico a convertir (acepta coma decimal)| `12,5`              |
| `origen`       | Unidad de origen dentro de la magnitud         | `km`                |
| `destino`      | Unidad de destino dentro de la magnitud        | `mi`                |

Ejemplo de petición HTTP:

```http
POST /api/convert
Content-Type: application/json

{ "magnitud": "longitud", "valor": 12.5, "origen": "km", "destino": "mi" }
```

---

## 3. Menú (seis magnitudes y sus unidades)

| # | Magnitud     | Unidades disponibles                                                        |
| - | ------------ | --------------------------------------------------------------------------- |
| 1 | Longitud     | km, m, cm, mm, mi, yd, ft, in                                               |
| 2 | Área         | km², ha, m², cm², yd², ft², acre, in²                                        |
| 3 | Volumen      | m³, L, mL, cm³, gal, ft³, in³                                                |
| 4 | Masa         | t, kg, g, mg, lb, oz                                                        |
| 5 | Tiempo       | sem, d, h, min, s, ms                                                       |
| 6 | Temperatura  | °C, °F, K                                                                   |

El menú completo se sirve dinámicamente en `GET /api/magnitudes`, de modo que
la interfaz siempre muestra las mismas opciones que valida el backend.

---

## 4. Proceso (factores y fórmulas)

### 4.1 Magnitudes con factor multiplicativo

Todas menos temperatura se convierten a través de una **unidad base**:

```
resultado = valor × factor_origen ÷ factor_destino
```

| Magnitud   | Unidad base | Factores (1 unidad = … base)                                              |
| ---------- | ----------- | ------------------------------------------------------------------------- |
| Longitud   | m           | km 1000 · m 1 · cm 0,01 · mm 0,001 · mi 1609,344 · yd 0,9144 · ft 0,3048 · in 0,0254 |
| Área       | m²          | km² 1×10⁶ · ha 10 000 · m² 1 · cm² 1×10⁻⁴ · yd² 0,83612736 · ft² 0,09290304 · acre 4046,8564224 · in² 0,00064516 |
| Volumen    | m³          | m³ 1 · L 0,001 · mL 1×10⁻⁶ · cm³ 1×10⁻⁶ · gal 0,003785411784 · ft³ 0,028316846592 · in³ 1,6387064×10⁻⁵ |
| Masa       | kg          | t 1000 · kg 1 · g 0,001 · mg 1×10⁻⁶ · lb 0,45359237 · oz 0,028349523125   |
| Tiempo     | s           | sem 604 800 · d 86 400 · h 3 600 · min 60 · s 1 · ms 0,001                |

Ejemplo: `12,5 km → mi` ⇒ `12,5 × 1000 ÷ 1609,344 = 7,76714 mi`.

### 4.2 Temperatura (fórmulas específicas)

La temperatura **no** se convierte con un factor simple. Se normaliza primero a
grados Celsius y luego se pasa a la unidad destino:

```
Para origen °F:  °C = (°F − 32) × 5/9
Para origen  K:  °C = K − 273,15

Para destino °F: °F = (°C × 9/5) + 32
Para destino  K: K  = °C + 273,15
```

Fórmulas directas usadas en la respuesta:

- `°F = (°C × 9/5) + 32`
- `K  = °C + 273,15`

---

## 5. Validación

| Condición                                    | Código de error           | Mensaje / efecto                              |
| -------------------------------------------- | ------------------------- | --------------------------------------------- |
| Magnitud fuera de las seis opciones          | `INVALID_MAGNITUDE`       | "Opción inválida…" (HTTP 400)                 |
| Valor vacío, `NaN`, `Infinity` o texto       | `INVALID_VALUE`           | "no es un dato numérico válido" (HTTP 400)    |
| Unidad desconocida en la magnitud            | `INVALID_UNIT`            | "no existe en la magnitud…" (HTTP 400)        |
| Unidad que pertenece a otra magnitud         | `INVALID_UNIT`            | "no es compatible con…" (HTTP 400)            |
| Temperatura < 0 K (−273,15 °C)               | `BELOW_ABSOLUTE_ZERO`     | "por debajo del cero absoluto" (HTTP 400)     |

Además se normalizan la coma decimal (`273,15`) y las variantes de unidades
(`°C`, `celsius`, `K`, `kelvin`…).

---

## 6. Salidas y repetición

Respuesta exitosa:

```json
{
  "ok": true,
  "magnitud": { "id": "longitud", "nombre": "Longitud" },
  "entrada": { "valor": 12.5, "unidad": { "id": "km", "nombre": "Kilómetro", "simbolo": "km" } },
  "destino": { "id": "mi", "nombre": "Milla", "simbolo": "mi" },
  "resultado": 7.767139905,
  "simbolo": "mi",
  "texto": "7.767139905 mi",
  "formula": "12.5 × 1000 ÷ 1609.344",
  "factorOrigen": 1000,
  "factorDestino": 1609.344
}
```

- El resultado siempre se muestra **con su símbolo de unidad** (`texto`).
- La API no guarda estado: el usuario puede repetir conversiones indefinidamente
  sin reiniciar la herramienta (etapa de repetición).

---

## 7. Consideración especial: temperatura

Como exige el enunciado, la temperatura se trata aparte:

- `°F = (°C × 9/5) + 32`
- `K = °C + 273,15`
- No existe un factor multiplicativo único que relacione °C, °F y K.
- Se valida el **cero absoluto**: ningún resultado puede quedar por debajo de
  `0 K = −273,15 °C = −459,67 °F`.
