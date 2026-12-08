import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rng, cyrb128 } from '../src/core/rng.js';
import { codigoVerificacion } from '../src/core/verificacion.js';
import { normalizarEdicion } from '../src/core/semillas.js';

test('Rng es determinista y reproduce una secuencia guardada', () => {
  const a = new Rng('hola'), b = new Rng('hola');
  const sa = Array.from({ length: 20 }, () => a.int(1000));
  const sb = Array.from({ length: 20 }, () => b.int(1000));
  assert.deepEqual(sa, sb);
  // Instantánea: si esto cambia, cambió el PRNG y hay que subir VERSION_REGLAS.
  assert.deepEqual(cyrb128('corte-limpio'), [58210181, 2255213999, 761955957, 1559088806]);
  const r = new Rng('instantanea');
  assert.deepEqual([r.int(10), r.int(10), r.int(10), r.int(100), r.int(7), r.u32()], [8, 4, 6, 60, 6, 1918238676]);
});

test('Rng.int no se sale del rango y barajar conserva elementos', () => {
  const r = new Rng('x');
  for (let i = 0; i < 2000; i++) { const v = r.int(7); assert.ok(v >= 0 && v < 7); }
  const l = [1, 2, 3, 4, 5, 6];
  assert.deepEqual(r.barajar(l).sort((a, b) => a - b), l);
});

test('código de verificación: formato, determinismo y sensibilidad', () => {
  const c = codigoVerificacion(3, 2, '');
  assert.match(c, /^[A-Z0-9]{2}-[A-Z0-9]{2}$/);
  assert.equal(c, codigoVerificacion(3, 2, ''));
  assert.notEqual(c, codigoVerificacion(3, 3, ''));
  assert.notEqual(c, codigoVerificacion(4, 2, ''));
  assert.notEqual(c, codigoVerificacion(3, 2, 'ABCD'));
  assert.notEqual(c, codigoVerificacion(3, 2, '', 999));
});

test('edición se normaliza', () => {
  assert.equal(normalizarEdicion('ab-cd'), 'ABCD');
  assert.equal(normalizarEdicion('x'), '');
  assert.equal(normalizarEdicion('ñandú99'), 'NANDU9');
});
