// Simula una partida completa resolviendo con lo visible (como lo haría un equipo perfecto).
import { generarPartida } from '../../src/core/generador.js';
import { iniciarLectura, iniciarDesarme, aplicarAccion, modulosVisibles, capaResuelta, reglasDe, recolectarRecuerdos, restanteMs, tick } from '../../src/core/partida.js';
import { modulo } from '../../src/modulos/registro.js';
import { textoReloj } from '../../src/core/temporizador.js';

export function simularPartida({ exp, nivel, semilla, dif, edicion = '', pasoMs = 1500 }) {
  const p = generarPartida({ exp, nivel, edicion, semillaBomba: semilla, dif });
  iniciarLectura(p, 0);
  iniciarDesarme(p, 1000);
  let ahora = 1000;
  const reglas = reglasDe(p);
  const pend = { __recuerdos: () => recolectarRecuerdos(p) };
  const preguntasNucleo = [];
  for (let vuelta = 0; vuelta < 400 && !p.fin; vuelta++) {
    // Atender needies activos primero.
    for (const m of p.modulos.filter((x) => modulo(x.id).tipo === 'needy')) {
      const def = modulo(m.id);
      const pasos = def.solucionar(def.visible(m.estado), reglas.porModulo[m.id], p.bordes);
      for (const paso of pasos) aplicarAccion(p, m.uid, paso.zona, paso.evento, (ahora += paso.esperaMs || 200));
    }
    const tapa = p.tapas.find((t) => t.capa === p.capaActual && !t.estado.resuelto && capaResuelta(p, t.capa));
    const pendientes = tapa ? [tapa] : modulosVisibles(p).filter((m) => !m.estado.resuelto && modulo(m.id).tipo !== 'needy');
    if (!pendientes.length) { tick(p, (ahora += pasoMs)); continue; }
    const m = pendientes[0];
    const def = modulo(m.id);
    if (m.id === 'nucleo' && m.estado.preguntas.length && !preguntasNucleo.length) preguntasNucleo.push(...m.estado.preguntas);
    const vis = def.visible(m.estado);
    if (m.id === 'pulsador') vis.colorTiraReal = m.estado.colorTira;
    const pasos = def.solucionar(vis, reglas.porModulo[m.id], p.bordes, pend);
    for (const paso of pasos) {
      ahora += paso.esperaMs || pasoMs;
      if (paso.relojConDigito != null) {
        let guarda = 0;
        while (!textoReloj(restanteMs(p, ahora)).includes(String(paso.relojConDigito)) && guarda++ < 100) ahora += 250;
      }
      aplicarAccion(p, m.uid, paso.zona, paso.evento, ahora);
      if (p.fin) break;
    }
  }
  return { p, preguntasNucleo };
}
