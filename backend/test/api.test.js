/**
 * api.test.js — Pruebas HTTP de extremo a extremo de la API Express.
 *
 * Levanta la app real en un puerto efímero y hace peticiones fetch reales.
 * Sin dependencias extra (node:test + fetch nativo de Node 20+).
 *
 * Ejecutar con: npm test --workspace backend
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(() => new Promise((resolve) => server.close(resolve)));

const post = (body) =>
  fetch(`${base}/api/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

test('GET /api/health → 200 y estado up', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.equal(d.ok, true);
  assert.equal(d.status, 'up');
});

test('GET /api/magnitudes → las 6 magnitudes', async () => {
  const res = await fetch(`${base}/api/magnitudes`);
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.equal(d.magnitudes.length, 6);
});

test('POST /api/convert → conversión correcta (100 C → 212 F)', async () => {
  const res = await post({ magnitud: 'temperatura', valor: 100, origen: 'C', destino: 'F' });
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.equal(d.resultado, 212);
  assert.equal(d.simbolo, '°F');
});

test('POST /api/convert → acepta coma decimal y miles es-CO', async () => {
  const res = await post({ magnitud: 'longitud', valor: '1.234,56', origen: 'm', destino: 'cm' });
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.ok(Math.abs(d.resultado - 123456) < 1e-6);
});

test('GET /api/convert?query → conversión por query string', async () => {
  const res = await fetch(`${base}/api/convert?magnitud=longitud&valor=1&origen=mi&destino=km`);
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.ok(Math.abs(d.resultado - 1.609344) < 1e-9);
});

test('POST valor no numérico → 400 INVALID_VALUE', async () => {
  const res = await post({ magnitud: 'longitud', valor: 'abc', origen: 'm', destino: 'km' });
  assert.equal(res.status, 400);
  const d = await res.json();
  assert.equal(d.error.code, 'INVALID_VALUE');
});

test('POST hexadecimal → 400 INVALID_VALUE (validación estricta)', async () => {
  const res = await post({ magnitud: 'longitud', valor: '0x10', origen: 'm', destino: 'km' });
  assert.equal(res.status, 400);
  const d = await res.json();
  assert.equal(d.error.code, 'INVALID_VALUE');
});

test('POST bajo cero absoluto → 400 BELOW_ABSOLUTE_ZERO', async () => {
  const res = await post({ magnitud: 'temperatura', valor: -300, origen: 'C', destino: 'K' });
  assert.equal(res.status, 400);
  const d = await res.json();
  assert.equal(d.error.code, 'BELOW_ABSOLUTE_ZERO');
});

test('POST unidad incompatible → 400 INVALID_UNIT', async () => {
  const res = await post({ magnitud: 'longitud', valor: 1, origen: 'kg', destino: 'm' });
  assert.equal(res.status, 400);
  const d = await res.json();
  assert.equal(d.error.code, 'INVALID_UNIT');
});

test('POST JSON mal formado → 400 INVALID_JSON', async () => {
  const res = await fetch(`${base}/api/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{roto'
  });
  assert.equal(res.status, 400);
  const d = await res.json();
  assert.equal(d.error.code, 'INVALID_JSON');
});

test('GET /api/ruta-inexistente → 404 NOT_FOUND en JSON', async () => {
  const res = await fetch(`${base}/api/no-existe`);
  assert.equal(res.status, 404);
  const d = await res.json();
  assert.equal(d.error.code, 'NOT_FOUND');
});

test('CORS: la API permite origen cruzado (frontend en otro puerto)', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});

test('OPTIONS /api/convert → 204 (preflight CORS)', async () => {
  const res = await fetch(`${base}/api/convert`, { method: 'OPTIONS' });
  assert.equal(res.status, 204);
});

test('GET / → página HTML de prueba', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('Convertidor'));
});
