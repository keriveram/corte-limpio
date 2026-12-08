// Cableado: reglas condicionales en orden, distintas para 3, 4, 5 y 6 cables.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const COLORES_CABLE = ['rojo', 'azul', 'amarillo', 'blanco', 'negro', 'verde'];
export const CANTIDADES = [3, 4, 5, 6];

/**
 * Tipos de condición sobre los cables. Cada uno trae una acción compatible
 * (la acción siempre apunta a un cable que existe cuando la condición se cumple).
 */
function reglaAleatoria(rng, n) {
  const tipo = rng.ponderado(
    ['sinColor', 'unoColor', 'variosColor', 'ultimoColor', 'primeroColor', 'hayFranja', 'masQue', 'bordeConColor', 'borde'],
    [3, 2, 3, 2, 2, 2, 2, 3, 2],
  );
  const c = rng.elegir(COLORES_CABLE);
  const pos = () => ({ tipo: 'posicion', k: rng.rango(1, n) });
  switch (tipo) {
    case 'sinColor': return { cond: { tipo, c }, accion: pos() };
    case 'unoColor': return { cond: { tipo, c }, accion: rng.azar(1, 2) ? { tipo: 'primeroDe', c } : pos() };
    case 'variosColor': return { cond: { tipo, c }, accion: { tipo: rng.azar(1, 2) ? 'ultimoDe' : 'primeroDe', c } };
    case 'ultimoColor': case 'primeroColor': return { cond: { tipo, c }, accion: pos() };
    case 'hayFranja': return { cond: { tipo }, accion: { tipo: rng.azar(1, 2) ? 'primeroFranja' : 'ultimoFranja' } };
    case 'masQue': {
      const c2 = rng.elegir(COLORES_CABLE.filter((x) => x !== c));
      return { cond: { tipo, c, c2 }, accion: { tipo: 'ultimoDe', c } };
    }
    case 'bordeConColor': return { cond: { tipo, c, borde: condicionAleatoria(rng) }, accion: { tipo: 'primeroDe', c } };
    default: return { cond: { tipo: 'borde', borde: condicionAleatoria(rng) }, accion: pos() };
  }
}

const claveRegla = (r) => JSON.stringify(r.cond);

/** @param {import('../../core/rng.js').Rng} rng */
export function generarReglas(rng) {
  const porCantidad = {};
  const otroCaso = {};
  for (const n of CANTIDADES) {
    const lista = [];
    const vistas = new Set();
    let intentos = 0;
    while (lista.length < 4 && intentos++ < 200) {
      const r = reglaAleatoria(rng, n);
      // Sin condiciones repetidas, y como mucho una condición "solo de bordes" por lista.
      if (vistas.has(claveRegla(r))) continue;
      if (r.cond.tipo === 'borde' && lista.some((x) => x.cond.tipo === 'borde')) continue;
      vistas.add(claveRegla(r));
      lista.push(r);
    }
    porCantidad[n] = lista;
    otroCaso[n] = rng.rango(1, n);
  }
  return { porCantidad, otroCaso };
}

const cuenta = (cables, c) => cables.filter((x) => x.color === c).length;

export function cumpleCondicion(cond, cables, bordes) {
  switch (cond.tipo) {
    case 'sinColor': return cuenta(cables, cond.c) === 0;
    case 'unoColor': return cuenta(cables, cond.c) === 1;
    case 'variosColor': return cuenta(cables, cond.c) > 1;
    case 'ultimoColor': return cables[cables.length - 1].color === cond.c;
    case 'primeroColor': return cables[0].color === cond.c;
    case 'hayFranja': return cables.some((x) => x.franja);
    case 'masQue': return cuenta(cables, cond.c) > cuenta(cables, cond.c2);
    case 'bordeConColor': return evaluar(cond.borde, bordes) && cuenta(cables, cond.c) > 0;
    case 'borde': return evaluar(cond.borde, bordes);
    default: throw new Error('cond cables ' + cond.tipo);
  }
}

/** Índice (0..n-1) del cable que indica una acción, o -1 si no aplica. */
export function aplicarAccion(accion, cables) {
  switch (accion.tipo) {
    case 'posicion': return accion.k - 1 < cables.length ? accion.k - 1 : -1;
    case 'primeroDe': return cables.findIndex((x) => x.color === accion.c);
    case 'ultimoDe': { for (let i = cables.length - 1; i >= 0; i--) if (cables[i].color === accion.c) return i; return -1; }
    case 'primeroFranja': return cables.findIndex((x) => x.franja);
    case 'ultimoFranja': { for (let i = cables.length - 1; i >= 0; i--) if (cables[i].franja) return i; return -1; }
    default: throw new Error('acción cables ' + accion.tipo);
  }
}

/**
 * Lo que haría el Indicador: recorrer las reglas en orden con lo que el Desarmador describe.
 * @param {{color:string, franja:string|null}[]} cables  (visibles)
 * @returns {{indice:number, regla:number}} regla = índice de la regla usada (-1 = "en otro caso")
 */
export function resolverCables(reglas, cables, bordes) {
  const n = cables.length;
  const lista = reglas.porCantidad[n];
  for (let i = 0; i < lista.length; i++) {
    if (cumpleCondicion(lista[i].cond, cables, bordes)) {
      const idx = aplicarAccion(lista[i].accion, cables);
      if (idx < 0) throw new Error('Regla de cables sin cable válido');
      return { indice: idx, regla: i };
    }
  }
  return { indice: reglas.otroCaso[n] - 1, regla: -1 };
}
