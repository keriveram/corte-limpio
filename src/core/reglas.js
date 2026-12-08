// Construye las reglas de un manual: (versión, expediente, edición) → semilla; el nivel elige secciones.
import { Rng } from './rng.js';
import { semillaReglas, semillaModulo, semillaNivel } from './semillas.js';
import { MODULOS } from '../modulos/registro.js';

const cache = new Map();

/**
 * @param {number} exp @param {number} nivel @param {string} edicion
 * @returns {{semilla:string, exp:number, nivel:number, edicion:string, ids:string[], porModulo:Record<string,any>, extras:any}}
 */
export function construirReglas(exp, nivel, edicion) {
  const clave = `${exp}|${nivel}|${edicion}`;
  if (cache.has(clave)) return cache.get(clave);
  const semilla = semillaReglas(exp, edicion);
  const ids = MODULOS.filter((m) => m.nivelMinimo <= nivel).map((m) => m.id);
  /** @type {Record<string, any>} */
  const porModulo = {};
  for (const id of ids) {
    const m = MODULOS.find((x) => x.id === id);
    porModulo[id] = m.generarReglas(new Rng(semillaModulo(semilla, id)), { exp, edicion });
  }
  // Ajustes propios del nivel (fe de erratas, censura): se agregan en F3 desde semillaNivel.
  const extras = { semillaNivel: semillaNivel(semilla, nivel) };
  const r = { semilla, exp, nivel, edicion, ids, porModulo, extras };
  cache.set(clave, r);
  return r;
}
