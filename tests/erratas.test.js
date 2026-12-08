// Niveles 4–5: fe de erratas (cambia la regla vigente) y censura (César).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarTextos } from './ayudas/entorno.js';
import { construirReglas } from '../src/core/reglas.js';
import { generarManual, cifrarCesar } from '../src/manual/manual.js';

cargarTextos();

test('César: corre letras, quita tildes y respeta lo demás', () => {
  assert.equal(cifrarCesar('Abc, xyz 12', 3), 'DEF, ABC 12');
  assert.equal(cifrarCesar('canción <b>Ñandú</b>', 1), 'DBODJPO OBOEV');
});

test('niveles 1–3 sin erratas ni censura; 4 y 5 con ellas', () => {
  for (let exp = 1; exp <= 9; exp++) {
    for (const nivel of [1, 2, 3]) {
      assert.equal(construirReglas(exp, nivel, '').extras.erratas.length, 0);
      const html = generarManual(exp, nivel, '', {}).html;
      assert.ok(!html.includes('sec-erratas') && !html.includes('class="censura"'));
    }
    assert.equal(construirReglas(exp, 4, '').extras.erratas.length, 1);
    assert.equal(construirReglas(exp, 5, '').extras.erratas.length, 2);
    for (const nivel of [4, 5]) {
      const html = generarManual(exp, nivel, '', {}).html;
      assert.ok(html.includes('sec-erratas'), 'fe de erratas en ' + exp + '/' + nivel);
      assert.ok(html.includes('class="censura"'), 'censura en ' + exp + '/' + nivel);
    }
  }
});

test('la errata cambia de verdad la regla vigente respecto de la impresa', () => {
  for (let exp = 1; exp <= 9; exp++) {
    const r = construirReglas(exp, 5, '');
    for (const e of r.extras.erratas) {
      assert.notDeepEqual(r.porModulo[e.id], r.extras.originales[e.id], exp + ' ' + e.id);
    }
  }
});
