// Partidas completas por nivel (capas, tapas, needies, núcleo) y prueba 6: recuerdos coherentes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simularPartida } from './ayudas/simular.js';
import { cargarTextos, dificultades } from './ayudas/entorno.js';
import { generarPartida } from '../src/core/generador.js';
import { iniciarLectura, iniciarDesarme, tick, aplicarAccion, reglasDe } from '../src/core/partida.js';
import { modulo } from '../src/modulos/registro.js';

cargarTextos();
const dif = dificultades();
const N = Number(process.env.CL_PARTIDAS || 60);

for (let nivel = 1; nivel <= 5; nivel++) {
  test(`nivel ${nivel}: ${N} partidas completas se desactivan sin errores`, () => {
    for (let i = 0; i < N; i++) {
      const { p, preguntasNucleo } = simularPartida({ exp: 1 + (i % 9), nivel, semilla: `sim${nivel}-${i}`, dif });
      assert.ok(p.fin, `nivel ${nivel} partida ${i} sin terminar (capa ${p.capaActual})`);
      assert.equal(p.fin.tipo, 'exito', `nivel ${nivel} partida ${i}: ${JSON.stringify(p.fin)} log ${JSON.stringify(p.log.slice(-4))}`);
      assert.equal(p.errores, 0);
      assert.equal(p.capaActual, p.capas + (p.conNucleo ? 1 : 0));
      if (p.conNucleo) {
        assert.ok(preguntasNucleo.length >= 1);
        for (const q of preguntasNucleo) {
          assert.ok(q.opciones.includes(q.respuesta), 'la respuesta está entre las opciones');
          assert.equal(new Set(q.opciones).size, q.opciones.length, 'opciones sin repetir');
          assert.ok(q.codigo && q.codigo.startsWith('R-'));
        }
      }
    }
  });
}

test('recuerdos: las respuestas coinciden con lo que pasó', () => {
  for (let i = 0; i < 40; i++) {
    const { p } = simularPartida({ exp: 1 + (i % 9), nivel: 3, semilla: 'rec' + i, dif });
    const nuc = p.modulos.find((m) => m.id === 'nucleo');
    for (const q of nuc.estado.preguntas) {
      if (q.clave === 'global.erroresCapa2') assert.equal(q.respuesta, String(p.memoria.erroresAlAbrir2));
      if (q.clave === 'cables.color') {
        const c = p.modulos.find((m) => m.id === 'cables');
        assert.equal(q.respuesta, c.estado.cables[c.estado.cortadoCorrecto].color);
      }
      if (q.clave === 'laberinto.filaMeta') {
        const l = p.modulos.find((m) => m.id === 'laberinto');
        assert.equal(Number(q.respuesta), Math.floor(l.estado.meta / 6) + 1);
      }
    }
  }
});

test('válvula: si nadie responde, cada vencimiento es un error', () => {
  let p, i = 0;
  do { p = generarPartida({ exp: 6, nivel: 3, edicion: '', semillaBomba: 'val' + i++, dif }); } while (!p.modulos.some((m) => m.id === 'valvula'));
  p.maxErrores = 99;
  iniciarLectura(p, 0); iniciarDesarme(p, 1000);
  tick(p, 1000 + 49000);
  assert.equal(p.errores, 0);
  tick(p, 1000 + 50000 + 36000);
  assert.equal(p.errores, 1);
  // Responder bien no suma errores.
  const v = p.modulos.find((m) => m.id === 'valvula');
  const t2 = v.estado.siguienteEn + 1000;
  tick(p, t2);
  assert.ok(v.estado.activaHasta > 0);
  const def = modulo('valvula');
  const paso = def.solucionar(def.visible(v.estado), reglasDe(p).porModulo.valvula, p.bordes)[0];
  aplicarAccion(p, v.uid, paso.zona, paso.evento, t2 + 500);
  assert.equal(p.errores, 1);
});

test('condensador: se llena solo y la palanca correcta lo vacía', () => {
  let p, i = 0;
  do { p = generarPartida({ exp: 2, nivel: 5, edicion: '', semillaBomba: 'con' + i++, dif }); } while (!p.modulos.some((m) => m.id === 'condensador'));
  p.maxErrores = 99;
  const c = p.modulos.find((m) => m.id === 'condensador');
  iniciarLectura(p, 0); iniciarDesarme(p, 1000);
  for (const o of p.modulos.filter((m) => m.id === 'valvula')) o.estado.siguienteEn = 1e15; // aislar
  tick(p, 1000 + 20000 + 54000);
  assert.equal(p.errores, 0);
  tick(p, 1000 + 20000 + 56000);
  assert.equal(p.errores, 1, 'al llenarse es un error');
  tick(p, 1000 + 20000 + 56000 + 30000);
  const def = modulo('condensador');
  const pasos = def.solucionar(def.visible(c.estado), reglasDe(p).porModulo.condensador, p.bordes);
  assert.equal(pasos.length, 2);
  let t = 1000 + 20000 + 56000 + 30000;
  for (const s of pasos) aplicarAccion(p, c.uid, s.zona, s.evento, (t += s.esperaMs || 100));
  assert.ok(c.estado.carga < 50, 'descargado: ' + c.estado.carga);
  assert.equal(p.errores, 1);
});
