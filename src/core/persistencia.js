// Guardado de la partida activa en localStorage (anti-recarga) y de preferencias.
import { VERSION_REGLAS } from '../version.js';

const CLAVE_PARTIDA = 'cl.partida';

function almacen() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function guardarPartida(p) {
  const a = almacen(); if (!a) return;
  try { a.setItem(CLAVE_PARTIDA, JSON.stringify(p)); } catch { /* sin espacio: se ignora */ }
}

export function cargarPartida() {
  const a = almacen(); if (!a) return null;
  try {
    const p = JSON.parse(a.getItem(CLAVE_PARTIDA) || 'null');
    if (!p || p.v !== VERSION_REGLAS) return null;
    return p;
  } catch { return null; }
}

export function borrarPartida() {
  const a = almacen(); if (a) a.removeItem(CLAVE_PARTIDA);
}

export function leer(clave, porDefecto) {
  const a = almacen(); if (!a) return porDefecto;
  try { const v = a.getItem('cl.' + clave); return v == null ? porDefecto : JSON.parse(v); } catch { return porDefecto; }
}

export function escribir(clave, valor) {
  const a = almacen(); if (!a) return;
  try { a.setItem('cl.' + clave, JSON.stringify(valor)); } catch { /* ignorar */ }
}
