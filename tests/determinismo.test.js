// Prueba 1: determinismo del manual y del código de verificación (en el mismo proceso y contra instantánea).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cyrb128 } from '../src/core/rng.js';
import { generarManual } from '../src/manual/manual.js';
import { codigoVerificacion } from '../src/core/verificacion.js';
import { VERSION_REGLAS } from '../src/version.js';
import { cargarTextos } from './ayudas/entorno.js';

cargarTextos();
const RUTA = new URL('./instantaneas/manuales.json', import.meta.url);
const expData = (n) => {
  const indice = JSON.parse(fs.readFileSync(new URL('../data/expedientes/indice.json', import.meta.url), 'utf8')).expedientes;
  return JSON.parse(fs.readFileSync(new URL('../data/expedientes/' + indice[n - 1], import.meta.url), 'utf8'));
};
const hash = (s) => cyrb128(s).map((x) => x.toString(16).padStart(8, '0')).join('');

const CASOS = [];
for (let exp = 1; exp <= 9; exp++) for (let niv = 1; niv <= 5; niv++) CASOS.push([exp, niv, '']);
CASOS.push([3, 2, 'TORO'], [7, 5, 'ZZ99Q']);

test('el manual y el código son idénticos al generarlos dos veces', () => {
  for (const [e, n, ed] of CASOS) {
    const a = generarManual(e, n, ed, expData(e));
    const b = generarManual(e, n, ed, expData(e));
    assert.equal(hash(a.html), hash(b.html));
    assert.equal(a.codigo, codigoVerificacion(e, n, ed));
  }
});

test('el manual coincide con la instantánea guardada (si cambia una regla, sube VERSION_REGLAS)', () => {
  const inst = fs.existsSync(RUTA) ? JSON.parse(fs.readFileSync(RUTA, 'utf8')) : {};
  let cambiado = false;
  for (const [e, n, ed] of CASOS) {
    const k = `v${VERSION_REGLAS}|${e}|${n}|${ed}`;
    const h = hash(generarManual(e, n, ed, expData(e)).html) + '|' + codigoVerificacion(e, n, ed);
    if (!inst[k] || process.env.CL_ACTUALIZAR_INSTANTANEAS === '1') { inst[k] = h; cambiado = true; continue; }
    assert.equal(h, inst[k], `Manual ${k} cambió. Si fue a propósito, sube VERSION_REGLAS (o en desarrollo: CL_ACTUALIZAR_INSTANTANEAS=1).`);
  }
  if (cambiado) fs.writeFileSync(RUTA, JSON.stringify(inst, null, 1));
});

test('no se usa Math.random ni sort sin comparador en reglas, núcleo ni manual', () => {
  const revisar = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const ruta = dir + '/' + f.name;
      if (f.isDirectory()) { revisar(ruta); continue; }
      if (!f.name.endsWith('.js')) continue;
      const src = fs.readFileSync(ruta, 'utf8');
      assert.ok(!/Math\.random\s*\(/.test(src), 'Math.random() en ' + ruta);
      assert.ok(!/\.sort\(\s*\)/.test(src), 'sort() sin comparador en ' + ruta);
      assert.ok(!/localeCompare/.test(src), 'localeCompare en ' + ruta);
    }
  };
  revisar('src/core'); revisar('src/modulos'); revisar('src/manual');
});
