import { test } from 'node:test'
import assert from 'node:assert/strict'
import { convertir, parseValor, formatearResultado } from '../src/lib/convert.js'

const cerca = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`)

// ---------- Parseo y validación de datos ----------
test('parseValor acepta coma y punto decimal', () => {
  assert.equal(parseValor('25,5').valor, 25.5)
  assert.equal(parseValor('25.5').valor, 25.5)
  assert.equal(parseValor('  7  ').valor, 7)
  assert.equal(parseValor('1e3').valor, 1000)
})

test('parseValor rechaza datos no numéricos y vacíos', () => {
  assert.equal(parseValor('abc').ok, false)
  assert.equal(parseValor('12abc').ok, false)
  assert.equal(parseValor('').ok, false)
  assert.equal(parseValor('1,2,3').ok, false)
})

// ---------- Conversiones lineales ----------
test('longitud: metros a pies y millas a km', () => {
  cerca(convertir({ magnitudId: 'longitud', valor: '1', origenId: 'm', destinoId: 'ft' }).resultado, 3.280839895)
  cerca(convertir({ magnitudId: 'longitud', valor: '1', origenId: 'mi', destinoId: 'km' }).resultado, 1.609344)
  cerca(convertir({ magnitudId: 'longitud', valor: '100', origenId: 'cm', destinoId: 'm' }).resultado, 1)
})

test('masa: kg a libras y onzas a gramos', () => {
  cerca(convertir({ magnitudId: 'masa', valor: '1', origenId: 'kg', destinoId: 'lb' }).resultado, 2.2046226218)
  cerca(convertir({ magnitudId: 'masa', valor: '16', origenId: 'oz', destinoId: 'g' }).resultado, 453.59237)
})

test('tiempo y volumen', () => {
  cerca(convertir({ magnitudId: 'tiempo', valor: '1', origenId: 'h', destinoId: 'min' }).resultado, 60)
  cerca(convertir({ magnitudId: 'volumen', valor: '1', origenId: 'gal', destinoId: 'l' }).resultado, 3.785411784)
  cerca(convertir({ magnitudId: 'area', valor: '1', origenId: 'ha', destinoId: 'm2' }).resultado, 10000)
})

// ---------- Temperatura: fórmulas específicas ----------
test('temperatura: fórmulas correctas', () => {
  cerca(convertir({ magnitudId: 'temperatura', valor: '0', origenId: 'c', destinoId: 'f' }).resultado, 32)
  cerca(convertir({ magnitudId: 'temperatura', valor: '100', origenId: 'c', destinoId: 'f' }).resultado, 212)
  cerca(convertir({ magnitudId: 'temperatura', valor: '32', origenId: 'f', destinoId: 'c' }).resultado, 0)
  cerca(convertir({ magnitudId: 'temperatura', valor: '0', origenId: 'c', destinoId: 'k' }).resultado, 273.15)
  cerca(convertir({ magnitudId: 'temperatura', valor: '300', origenId: 'k', destinoId: 'c' }).resultado, 26.85)
  cerca(convertir({ magnitudId: 'temperatura', valor: '-40', origenId: 'c', destinoId: 'f' }).resultado, -40)
})

test('temperatura: rechaza bajo cero absoluto', () => {
  assert.equal(convertir({ magnitudId: 'temperatura', valor: '-300', origenId: 'c', destinoId: 'f' }).ok, false)
  assert.equal(convertir({ magnitudId: 'temperatura', valor: '-1', origenId: 'k', destinoId: 'c' }).ok, false)
  assert.equal(convertir({ magnitudId: 'temperatura', valor: '0', origenId: 'k', destinoId: 'c' }).ok, true)
})

// ---------- Unidades incompatibles / opciones inválidas ----------
test('rechaza unidades de otra magnitud', () => {
  const r = convertir({ magnitudId: 'longitud', valor: '1', origenId: 'm', destinoId: 'kg' })
  assert.equal(r.ok, false)
})

test('rechaza magnitud inválida', () => {
  assert.equal(convertir({ magnitudId: 'peso', valor: '1', origenId: 'kg', destinoId: 'lb' }).ok, false)
})

// ---------- Formato ----------
test('formatearResultado usa localización es-CO', () => {
  assert.equal(formatearResultado(1234.5, 2), '1.234,5')
  assert.equal(formatearResultado(5, 4), '5')
})
