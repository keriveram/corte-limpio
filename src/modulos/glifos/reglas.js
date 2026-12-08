// Teclado de glifos: columnas de glifos inventados; la columna que contiene los 4 da el orden.
import { IDS_GLIFOS } from './formas.js';
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const N_COLUMNAS = 6;
export const POR_COLUMNA = 7;

export function generarReglas(rng) {
  const usos = new Map(IDS_GLIFOS.map((g) => [g, 0]));
  const columnas = [];
  for (let c = 0; c < N_COLUMNAS; c++) {
    // Preferir glifos menos usados para que las columnas se repartan bien.
    const orden = rng.barajar(IDS_GLIFOS).sort((a, b) => usos.get(a) - usos.get(b));
    const col = rng.barajar(orden.slice(0, POR_COLUMNA + 2)).slice(0, POR_COLUMNA);
    for (const g of col) usos.set(g, usos.get(g) + 1);
    columnas.push(col);
  }
  const invertir = rng.azar(1, 2) ? condicionAleatoria(rng) : null;
  return { columnas, invertir };
}

/** Columnas que contienen los 4 glifos. */
export function columnasCon(reglas, glifos) {
  const r = [];
  reglas.columnas.forEach((col, i) => { if (glifos.every((g) => col.includes(g))) r.push(i); });
  return r;
}

/** Orden correcto de las teclas (índices 0..3) a partir de lo visible. */
export function ordenCorrecto(reglas, glifos, bordes) {
  const cols = columnasCon(reglas, glifos);
  if (cols.length !== 1) throw new Error('Glifos sin columna única');
  const col = reglas.columnas[cols[0]];
  const idx = [0, 1, 2, 3].sort((a, b) => col.indexOf(glifos[a]) - col.indexOf(glifos[b]));
  if (reglas.invertir && evaluar(reglas.invertir, bordes)) idx.reverse();
  return idx;
}
