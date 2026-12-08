// Textos de la interfaz. Ninguna cadena visible se escribe directamente en el código de la interfaz.
import { cargarJSON } from '../core/datos.js';

/** @type {Record<string, any>} */
let dic = {};

export async function cargarIdioma(codigo = 'es') {
  dic = await cargarJSON(new URL(`./${codigo}.json`, import.meta.url));
}

/** Permite inyectar un diccionario (pruebas). */
export function usarDiccionario(d) { dic = d; }

/** Valor crudo (cadena, lista u objeto) de una clave con puntos. */
export function tr(clave) {
  let v = dic;
  for (const p of clave.split('.')) {
    if (v == null) return undefined;
    v = v[p];
  }
  return v;
}

/**
 * Texto con parámetros {nombre}.
 * @param {string} clave
 * @param {Record<string, string|number>} [params]
 */
export function t(clave, params) {
  const v = tr(clave);
  let s = typeof v === 'string' ? v : clave;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
  return s;
}
