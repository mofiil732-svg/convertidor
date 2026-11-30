/**
 * Prueba de interfaz (jsdom): verifica que la página cargue el menú,
 * ejecute una conversión al hacer clic en "Convertir" y muestre el
 * resultado en #resultado SIN lanzar el error de clase
 *   TypeError: Cannot read properties of null (reading 'classList')
 * que ocurría porque el helper $ pasaba "#resultado" a getElementById.
 *
 * Ejecutar con: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

function crearPagina() {
  return new JSDOM(html, {
    url: 'http://localhost:3000/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.fetch = async (url) => {
        if (String(url).includes('/api/magnitudes')) {
          return {
            json: async () => ({
              ok: true,
              magnitudes: [
                {
                  id: 'longitud',
                  nombre: 'Longitud',
                  tipo: 'factor',
                  unidades: [
                    { id: 'km', nombre: 'Kilómetro', simbolo: 'km', factor: 1000 },
                    { id: 'm', nombre: 'Metro', simbolo: 'm', factor: 1 },
                    { id: 'mi', nombre: 'Milla', simbolo: 'mi', factor: 1609.344 }
                  ]
                }
              ]
            })
          };
        }
        if (String(url).includes('/api/convert')) {
          return {
            json: async () => ({
              ok: true,
              magnitud: { id: 'longitud', nombre: 'Longitud' },
              texto: '7.767139905 mi',
              formula: '12.5 × 1000 ÷ 1609.344'
            })
          };
        }
        return { json: async () => ({ ok: false, error: { message: '404' } }) };
      };
    }
  });
}

function espera(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

test('la página carga el menú y el div #resultado existe', async () => {
  const dom = crearPagina();
  await espera(50);
  const { document } = dom.window;
  assert.ok(document.getElementById('resultado'), 'el div #resultado debe existir');
  assert.ok(document.getElementById('magnitud').options.length > 0, 'el menú debe cargarse');
  dom.window.close();
});

test('el helper $ resuelve ids con y sin # (regresión del bug de classList)', async () => {
  const dom = crearPagina();
  await espera(50);
  // Evalúa el helper en el contexto real de la página
  assert.equal(dom.window.eval("$('#resultado').tagName"), 'DIV');
  assert.equal(dom.window.eval("$('resultado').tagName"), 'DIV');
  assert.equal(dom.window.eval("$('#btnConvertir').tagName"), 'BUTTON');
  dom.window.close();
});

test('clic en "Convertir" muestra el resultado sin errores', async () => {
  const dom = crearPagina();
  const { window } = dom;
  const errores = [];
  window.addEventListener('error', (e) => errores.push(e.message));
  const rejectionHandler = (r) => errores.push(r && r.message);
  process.on('unhandledRejection', rejectionHandler);

  await espera(50);
  window.document.getElementById('btnConvertir').click();
  await espera(100);

  process.off('unhandledRejection', rejectionHandler);

  assert.deepEqual(errores, [], 'no debe lanzar errores (classList de null)');
  const box = window.document.getElementById('resultado');
  assert.match(box.textContent, /7\.767139905 mi/, 'debe mostrar el resultado con símbolo');
  assert.ok(box.classList.contains('error') === false, 'no debe marcar error');
  window.close();
});
