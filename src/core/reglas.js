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
  // Fe de erratas (niveles 4–5): una página posterior del manual corrige reglas de módulos.
  // La página del módulo sigue mostrando la regla original; la que vale es la corregida.
  const extras = { semillaNivel: semillaNivel(semilla, nivel), erratas: [], originales: {} };
  const nErratas = nivel >= 5 ? 2 : nivel >= 4 ? 1 : 0;
  if (nErratas) {
    const rng = new Rng(extras.semillaNivel + '|erratas');
    const candidatos = ids.filter((id) => MODULOS.find((x) => x.id === id).fesDeErratas);
    for (const id of rng.muestra(candidatos, Math.min(nErratas, candidatos.length))) {
      const def = MODULOS.find((x) => x.id === id);
      const { reglas: nuevas, nota } = def.fesDeErratas(porModulo[id], rng.hijo(id));
      extras.originales[id] = porModulo[id];
      porModulo[id] = nuevas;
      extras.erratas.push({ id, nota });
    }
  }
  const r = { semilla, exp, nivel, edicion, ids, porModulo, extras };
  cache.set(clave, r);
  return r;
}
