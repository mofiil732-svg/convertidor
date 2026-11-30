/**
 * app.js — API Express del convertidor de unidades.
 *
 * Endpoints:
 *   GET  /api/magnitudes  → menú de las 6 magnitudes con sus unidades (etapa 3)
 *   POST /api/convert     → ejecuta una conversión (etapas 2, 4, 5 y 6)
 *   GET  /api/convert     → conversión vía query string (para probar en el navegador)
 *   GET  /                → página web de prueba
 *
 * La herramienta es stateless: cada petición es independiente, por lo que
 * el usuario puede realizar tantas conversiones como quiera sin reiniciarla.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { convert, getMenu, ConverterError } from './converter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

/* ------------------------- 3. Menú de magnitudes -------------------------- */
app.get('/api/magnitudes', (_req, res) => {
  res.json({ ok: true, magnitudes: getMenu() });
});

/* ----------------- 2/4/5/6. Conversión (JSON body) ------------------------ */
app.post('/api/convert', (req, res) => {
  try {
    const { magnitud, valor, origen, destino } = req.body || {};
    const resultado = convert({ magnitud, valor, origen, destino });
    res.json(resultado);
  } catch (err) {
    handleError(err, res);
  }
});

/* -------------- Conversión vía query string (GET, para probar) ------------ */
app.get('/api/convert', (req, res) => {
  try {
    const { magnitud, valor, origen, destino } = req.query;
    const resultado = convert({ magnitud, valor, origen, destino });
    res.json(resultado);
  } catch (err) {
    handleError(err, res);
  }
});

/* -------------------------- Manejo de errores ----------------------------- */
function handleError(err, res) {
  if (err instanceof ConverterError) {
    // 400: el usuario envió datos inválidos (validación, etapa 5)
    return res.status(400).json({
      ok: false,
      error: { code: err.code, message: err.message }
    });
  }
  console.error(err);
  // 500: fallo inesperado del servidor
  res.status(500).json({
    ok: false,
    error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor.' }
  });
}

// Un cuerpo JSON mal formado debe responder JSON (no la página HTML de error).
app.use((err, _req, res, next) => {
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({
      ok: false,
      error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es un JSON válido.' }
    });
  }
  next(err);
});

/* --------------------------------- Export --------------------------------- */
// Equivalente ESM de `require.main === module`: solo escucha si se ejecuta directo.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✔ Convertidor de unidades escuchando en http://0.0.0.0:${PORT}`);
  });
}

export default app;
