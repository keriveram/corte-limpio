// Prueba 2 y 3: equidad, solubilidad y reglas sin contradicciones, para cada módulo y expediente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Rng } from '../src/core/rng.js';
import { generarBordes } from '../src/core/bordes.js';
import { construirReglas } from '../src/core/reglas.js';
import { MODULOS } from '../src/modulos/registro.js';
import { cargarTextos, jugarModulo } from './ayudas/entorno.js';

cargarTextos();
const N = Number(process.env.CL_BOMBAS || 2000);

for (const def of MODULOS.filter((m) => m.tipo === 'normal' || m.tipo === 'tapa')) {
  test(`equidad: ${def.id} se resuelve con solo lo visible (${N} bombas × 9 expedientes)`, () => {
    for (let exp = 1; exp <= 9; exp++) {
      for (const ed of ['', 'VETE7']) {
        const reglas = construirReglas(exp, 5, ed).porModulo[def.id];
        assert.ok(reglas, 'reglas para ' + def.id);
        const rng = new Rng(`equidad|${def.id}|${exp}|${ed}`);
        const n = ed ? Math.floor(N / 4) : N;
        for (let i = 0; i < n; i++) {
          const bordes = generarBordes(rng.hijo('b' + i));
          const estado = def.generarInstancia(rng.hijo('i' + i), reglas, { bordes, partida: {} });
          const r = jugarModulo(def, estado, reglas, bordes);
          assert.ok(r.ok, `${def.id} exp ${exp} bomba ${i}: ${JSON.stringify(r)}`);
        }
      }
    }
  });
}
