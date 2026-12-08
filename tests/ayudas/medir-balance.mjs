// Mide carga y tiempo reales por nivel: node tests/ayudas/medir-balance.mjs [bombas]
import { cargarTextos, dificultades } from './entorno.js';
import { generarPartida } from '../../src/core/generador.js';

cargarTextos();
const dif = dificultades();
const N = Number(process.argv[2] || 600);
const mmss = (s) => { const r = Math.round(s); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
for (let nivel = 1; nivel <= 5; nivel++) {
  const cargas = [], tiempos = [];
  for (let i = 0; i < N; i++) {
    const p = generarPartida({ exp: 1 + (i % 9), nivel, edicion: '', semillaBomba: `b${nivel}-${i}`, dif });
    cargas.push(p.carga); tiempos.push(p.tiempoTotalMs / 1000);
  }
  const res = (a) => [Math.min(...a), a.reduce((x, y) => x + y, 0) / a.length, Math.max(...a)];
  const [c0, c1, c2] = res(cargas), [t0, t1, t2] = res(tiempos);
  console.log(`nivel ${nivel}: carga ${c0} / ${c1.toFixed(1)} / ${c2} · tiempo ${mmss(t0)} / ${mmss(t1)} / ${mmss(t2)}`);
}
