// Ayudas para pruebas: carga textos y dificultades desde el disco.
import fs from 'node:fs';
import { usarDiccionario } from '../../src/i18n/i18n.js';

export function cargarTextos() {
  usarDiccionario(JSON.parse(fs.readFileSync(new URL('../../src/i18n/es.json', import.meta.url), 'utf8')));
}
export function dificultades() {
  return JSON.parse(fs.readFileSync(new URL('../../data/dificultades.json', import.meta.url), 'utf8'));
}

/**
 * Ejecuta la solución de un módulo con solo lo visible y comprueba que se resuelve sin errores.
 * @returns {{ok:boolean, errores:number, ultimo:string}}
 */
export function jugarModulo(def, estado, reglas, bordes, extra = {}) {
  let ahora = 1_000_000;
  const vis = def.visible(estado);
  if (def.id === 'pulsador') vis.colorTiraReal = estado.colorTira;
  if (extra.preparar) extra.preparar(vis, estado);
  let errores = 0, ultimo = 'nada';
  let pasos = def.solucionar(vis, reglas, bordes, extra.partida);
  for (let vuelta = 0; vuelta < 40; vuelta++) {
  for (const paso of pasos) {
    ahora += paso.esperaMs || 10;
    const texto = paso.relojConDigito != null ? `00:0${paso.relojConDigito}` : '05:55';
    const ctx = { bordes, reglas, reloj: { restanteMs: 300000, texto }, ahora, errores: 0, partida: extra.partida || {} };
    const r = def.accion(estado, paso.zona, paso.evento, ctx);
    if (r.estado) estado = r.estado;
    if (r.resultado === 'error') errores++;
    ultimo = r.resultado;
  }
  if (!def.multietapa || ultimo === 'resuelto' || errores) break;
  const v2 = def.visible(estado);
  pasos = def.solucionar(v2, reglas, bordes, extra.partida);
  }
  return { ok: ultimo === 'resuelto' && errores === 0, errores, ultimo };
}
