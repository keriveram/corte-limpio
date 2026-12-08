// Pruebas 4 y 5: balance y persistencia (serializar en medio de la partida; recargar después del fin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarPartida, parametrosNivel } from '../src/core/generador.js';
import { iniciarLectura, iniciarDesarme, aplicarAccion, alCargar, restanteMs, tick, reglasDe } from '../src/core/partida.js';
import { modulo, MODULOS } from '../src/modulos/registro.js';
import { textoReloj, crearReloj, acelerar, restante } from '../src/core/temporizador.js';
import { cargarTextos, dificultades } from './ayudas/entorno.js';

cargarTextos();
const dif = dificultades();

test('balance: s_nivel estrictamente decreciente y 5 niveles', () => {
  assert.equal(dif.niveles.length, 5);
  for (let i = 1; i < dif.niveles.length; i++) assert.ok(dif.niveles[i].segPorCarga < dif.niveles[i - 1].segPorCarga, 'segPorCarga debe bajar en el nivel ' + (i + 1));
  for (let i = 1; i < dif.niveles.length; i++) assert.ok(dif.niveles[i].modulos >= dif.niveles[i - 1].modulos);
});

test('balance: la carga generada cae en el rango de cada nivel', () => {
  const catalogoCompleto = MODULOS.filter((m) => m.tipo === 'normal').length >= 9;
  for (const n of dif.niveles) {
    for (let i = 0; i < 150; i++) {
      const p = generarPartida({ exp: 1 + (i % 9), nivel: n.nivel, edicion: '', semillaBomba: 'bal' + i, dif });
      assert.equal(p.modulos.filter((m) => m.capa > 0 && modulo(m.id).tipo === 'normal').length, n.modulos);
      if (catalogoCompleto || n.nivel <= 2) assert.ok(p.carga >= n.cargaMin && p.carga <= n.cargaMax, `nivel ${n.nivel}: carga ${p.carga}`);
      assert.equal(p.tiempoTotalMs % 15000, 0);
    }
  }
});

test('temporizador: ancla absoluta y aceleración sin saltos', () => {
  const r = crearReloj(60000, 1000);
  assert.equal(restante(r, 11000), 50000);
  const r2 = acelerar(r, 11000, 1250);
  assert.equal(restante(r2, 11000), 50000);
  assert.equal(restante(r2, 15000), 45000);
  assert.equal(textoReloj(61000), '01:01');
  assert.equal(textoReloj(500), '00:01');
});

function partidaN1(sem = 'pers') {
  let p, i = 0;
  do { p = generarPartida({ exp: 2, nivel: 1, edicion: '', semillaBomba: sem + (i++ || ''), dif }); } while (!p.modulos.some((m) => m.id === 'cables'));
  iniciarLectura(p, 1000);
  return p;
}

test('persistencia: serializar y deserializar en medio de la partida deja el mismo estado', () => {
  const p = partidaN1();
  iniciarDesarme(p, 5000);
  const m = p.modulos.find((x) => x.id === 'cables');
  aplicarAccion(p, m.uid, 'c0', { tipo: 'abajo' }, 6000);
  const copia = JSON.parse(JSON.stringify(p));
  assert.deepEqual(copia, p);
  alCargar(copia, 7000);
  assert.equal(restanteMs(copia, 7000), restanteMs(p, 7000));
  assert.equal(copia.errores, p.errores);
});

test('persistencia: recargar después del fin del tiempo da explosión', () => {
  const p = partidaN1('tarde');
  iniciarDesarme(p, 5000);
  const copia = JSON.parse(JSON.stringify(p));
  alCargar(copia, 5000 + p.tiempoTotalMs + 1);
  assert.ok(copia.fin);
  assert.equal(copia.fin.tipo, 'explosion');
  assert.equal(copia.fin.causa, 'tiempo');
});

test('persistencia: si la lectura terminó con la página cerrada, el reloj arrancó al final de la lectura', () => {
  const p = partidaN1('lect');
  const copia = JSON.parse(JSON.stringify(p));
  const finLect = p.lectura.finReal;
  alCargar(copia, finLect + 30000);
  assert.equal(copia.fase, 'desarme');
  assert.equal(restanteMs(copia, finLect + 30000), p.tiempoTotalMs - 30000);
});

test('errores: al llegar al límite, explota', () => {
  const p = partidaN1('err');
  iniciarDesarme(p, 5000);
  const g = p.modulos.find((x) => x.id === 'cables') || p.modulos[0];
  let t = 6000;
  for (let i = 0; i < p.maxErrores && !p.fin; i++) {
    // Provocar errores cortando cables que no son el correcto.
    const def = modulo(g.id);
    const vis = def.visible(g.estado);
    if (g.id === 'cables') {
      const bueno = def.solucionar(vis, reglasDe(p).porModulo.cables, p.bordes)[0].zona;
      const malo = g.estado.cables.map((_, k) => 'c' + k).find((z) => z !== bueno && !g.estado.cortados[Number(z.slice(1))]);
      if (!malo) break;
      aplicarAccion(p, g.uid, malo, { tipo: 'abajo' }, t += 100);
    }
  }
  if (g.id === 'cables' && g.estado.cables.length > p.maxErrores) {
    assert.ok(p.fin && p.fin.causa === 'errores');
  }
  tick(p, t + 1);
});

test('módulo firma: aparece siempre que el nivel lo permite', () => {
  for (const [exp, firma] of [[5, 'resistencias'], [6, 'telegrafo'], [8, 'combinacion']]) {
    for (let nivel = 3; nivel <= 5; nivel++) {
      for (let i = 0; i < 30; i++) {
        const p = generarPartida({ exp, nivel, edicion: '', semillaBomba: 'firma' + i, dif, firma });
        assert.ok(p.modulos.some((m) => m.id === firma), `${firma} en exp ${exp} nivel ${nivel}`);
      }
    }
    const p1 = generarPartida({ exp, nivel: 1, edicion: '', semillaBomba: 'firma', dif, firma });
    assert.ok(!p1.modulos.some((m) => m.id === firma), 'no antes de su nivel mínimo');
  }
});
