// Registro de etapas (memoria): 5 etapas; cada respuesta depende de lo presionado antes.
import { Rng } from '../../core/rng.js';

export const N_ETAPAS = 5;

/** Regla: posicion k | etiqueta k | posicionDe e | etiquetaDe e  (k en 1..4, e etapa anterior 1..). */
export function generarReglas(rng) {
  const etapas = [];
  for (let s = 1; s <= N_ETAPAS; s++) {
    const porPantalla = {};
    for (let d = 1; d <= 4; d++) {
      const tipos = s === 1 ? ['posicion', 'etiqueta'] : ['posicion', 'etiqueta', 'posicionDe', 'etiquetaDe', 'posicionDe', 'etiquetaDe'];
      const tipo = rng.elegir(tipos);
      if (tipo === 'posicion' || tipo === 'etiqueta') porPantalla[d] = { tipo, k: rng.rango(1, 4) };
      else porPantalla[d] = { tipo, e: rng.rango(1, s - 1) };
    }
    etapas.push(porPantalla);
  }
  return { etapas };
}

/** Datos de las 5 etapas para un intento: número en pantalla y etiquetas de los botones. */
export function etapasDeIntento(semilla, intento) {
  const rng = new Rng(semilla + '|intento:' + intento);
  const r = [];
  for (let i = 0; i < N_ETAPAS; i++) r.push({ pantalla: rng.rango(1, 4), etiquetas: rng.barajar([1, 2, 3, 4]) });
  return r;
}

/**
 * Posición (0..3) correcta en la etapa s (0-based), dado el historial de etapas anteriores.
 * @param {{pantalla:number, etiquetas:number[]}} etapa
 * @param {Array<{pos:number, etiqueta:number}>} historial
 */
export function posicionCorrecta(reglas, s, etapa, historial) {
  const r = reglas.etapas[s][etapa.pantalla];
  switch (r.tipo) {
    case 'posicion': return r.k - 1;
    case 'etiqueta': return etapa.etiquetas.indexOf(r.k);
    case 'posicionDe': return historial[r.e - 1].pos;
    case 'etiquetaDe': return etapa.etiquetas.indexOf(historial[r.e - 1].etiqueta);
    default: throw new Error('regla registro');
  }
}
