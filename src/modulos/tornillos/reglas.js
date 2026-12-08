// Tapa con tornillos: el orden depende de la cabeza de cada tornillo y de los bordes de la bomba.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const CABEZAS = ['ranura', 'cruz', 'estrella', 'hexagono', 'cuadrado'];
// 8 posiciones en el perímetro de la tapa, en sentido horario desde la esquina superior izquierda.
export const POSICIONES = [[16, 16], [64, 12], [112, 16], [116, 64], [112, 112], [64, 116], [16, 112], [12, 64]];

export function generarReglas(rng) {
  return {
    prioridad: rng.barajar(CABEZAS),
    antihorarioSi: condicionAleatoria(rng),
    empiezaEn: rng.int(4) * 2, // esquina donde empieza el recorrido: 0, 2, 4 o 6
  };
}

/** Orden correcto (índices de tornillos) según las reglas y los bordes. */
export function ordenTornillos(reglas, tornillos, bordes) {
  const anti = evaluar(reglas.antihorarioSi, bordes);
  const rango = (pos) => {
    const d = (pos - reglas.empiezaEn + 8) % 8;
    return anti ? (8 - d) % 8 : d;
  };
  const idx = tornillos.map((_, i) => i);
  idx.sort((a, b) => {
    const pa = reglas.prioridad.indexOf(tornillos[a].cabeza), pb = reglas.prioridad.indexOf(tornillos[b].cabeza);
    if (pa !== pb) return pa - pb;
    return rango(tornillos[a].pos) - rango(tornillos[b].pos);
  });
  return idx;
}
