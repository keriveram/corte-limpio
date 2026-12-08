// Pulsador: decidir si se toca y suelta o se mantiene; al mantener, una tira de luz dice el dígito.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const COLORES_BOTON = ['rojo', 'azul', 'amarillo', 'blanco', 'negro'];
export const PALABRAS_BOTON = ['QUIETO', 'YA', 'NUNCA', 'AHORA', 'CORTE', 'TOQUE'];
export const COLORES_TIRA = ['blanco', 'rojo', 'azul', 'amarillo', 'verde'];
export const UMBRAL_MANTENER_MS = 450;

function condAleatoria(rng) {
  const tipo = rng.ponderado(['color', 'palabra', 'colorYBorde', 'palabraYBorde', 'borde', 'colorYPalabra'], [2, 2, 3, 3, 2, 1]);
  const c = rng.elegir(COLORES_BOTON), w = rng.elegir(PALABRAS_BOTON);
  switch (tipo) {
    case 'color': return { tipo, c };
    case 'palabra': return { tipo, w };
    case 'colorYBorde': return { tipo, c, borde: condicionAleatoria(rng) };
    case 'palabraYBorde': return { tipo, w, borde: condicionAleatoria(rng) };
    case 'colorYPalabra': return { tipo, c, w };
    default: return { tipo: 'borde', borde: condicionAleatoria(rng) };
  }
}

export function generarReglas(rng) {
  const lista = [];
  const vistas = new Set();
  while (lista.length < 5) {
    const cond = condAleatoria(rng);
    const k = JSON.stringify(cond);
    if (vistas.has(k)) continue;
    if (cond.tipo === 'borde' && lista.some((r) => r.cond.tipo === 'borde')) continue;
    vistas.add(k);
    lista.push({ cond, decision: rng.azar(1, 2) ? 'tocar' : 'mantener' });
  }
  // Que haya de los dos tipos de decisión.
  if (lista.every((r) => r.decision === lista[0].decision)) lista[rng.int(5)].decision = lista[0].decision === 'tocar' ? 'mantener' : 'tocar';
  const otroCaso = rng.azar(1, 2) ? 'tocar' : 'mantener';
  const digitos = rng.muestra([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], COLORES_TIRA.length);
  const tira = {};
  COLORES_TIRA.forEach((c, i) => { tira[c] = digitos[i]; });
  const ajuste = rng.azar(1, 2) ? { borde: condicionAleatoria(rng), suma: rng.rango(1, 3) } : null;
  return { lista, otroCaso, tira, ajuste };
}

export function cumple(cond, boton, bordes) {
  switch (cond.tipo) {
    case 'color': return boton.color === cond.c;
    case 'palabra': return boton.palabra === cond.w;
    case 'colorYBorde': return boton.color === cond.c && evaluar(cond.borde, bordes);
    case 'palabraYBorde': return boton.palabra === cond.w && evaluar(cond.borde, bordes);
    case 'colorYPalabra': return boton.color === cond.c && boton.palabra === cond.w;
    case 'borde': return evaluar(cond.borde, bordes);
    default: throw new Error('cond pulsador ' + cond.tipo);
  }
}

/** @returns {'tocar'|'mantener'} */
export function decision(reglas, boton, bordes) {
  for (const r of reglas.lista) if (cumple(r.cond, boton, bordes)) return r.decision;
  return reglas.otroCaso;
}

/** Dígito en el que se suelta, según el color de la tira. */
export function digitoSoltar(reglas, colorTira, bordes) {
  let d = reglas.tira[colorTira];
  if (reglas.ajuste && evaluar(reglas.ajuste.borde, bordes)) d = (d + reglas.ajuste.suma) % 10;
  return d;
}
