// Derivación de semillas. El manual depende solo de (VERSION_REGLAS, expediente, edición);
// el nivel solo elige qué secciones aparecen y agrega fe de erratas.
import { VERSION_REGLAS } from '../version.js';

/** Normaliza el código de edición personalizada: mayúsculas, A-Z y 0-9, 4 a 6 caracteres; '' si es la estándar. */
export function normalizarEdicion(ed) {
  const s = String(ed || '').toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '');
  if (s.length < 4) return '';
  return s.slice(0, 6);
}

export function semillaReglas(exp, edicion, version = VERSION_REGLAS) {
  return `CL|reglas|v${version}|e${exp}|ed:${normalizarEdicion(edicion) || '-'}`;
}

export function semillaModulo(semReglas, idModulo) {
  return `${semReglas}|mod:${idModulo}`;
}

export function semillaNivel(semReglas, nivel) {
  return `${semReglas}|nivel:${nivel}`;
}

/** Semilla nueva para cada bomba. Usa crypto si existe; no participa en las reglas. */
export function nuevaSemillaBomba() {
  const a = new Uint32Array(2);
  if (globalThis.crypto && globalThis.crypto.getRandomValues) globalThis.crypto.getRandomValues(a);
  else { a[0] = Date.now() >>> 0; a[1] = (performance.now() * 1000) >>> 0; }
  return a[0].toString(36).toUpperCase().padStart(7, '0').slice(-7) + a[1].toString(36).toUpperCase().slice(-3);
}
