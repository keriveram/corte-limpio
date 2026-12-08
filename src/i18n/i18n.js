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
  const partes = clave.split('.');
  for (let i = 0; i < partes.length; i++) {
    if (v == null) return undefined;
    // Claves que contienen puntos (p. ej. 'cables.color' dentro de recuerdos.pregunta).
    const resto = partes.slice(i).join('.');
    if (i < partes.length - 1 && typeof v === 'object' && resto in v) return v[resto];
    v = v[partes[i]];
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
