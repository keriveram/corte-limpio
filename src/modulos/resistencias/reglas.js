// Banco de resistencias: código de colores, suma en serie y ley de Ohm (I = V / R), cuentas de cabeza.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const COLORES_BANDA = ['negro', 'cafe', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado', 'gris', 'blanco'];
export const MANTISAS = [10, 15, 20, 30, 40, 50];
export const MULTIPLICADORES = [10, 100];
export const VOLTAJES = [3, 6, 9, 12, 15, 18, 24, 30];
export const TERMINALES = ['A', 'B', 'C', 'D'];

export function generarReglas(rng) {
  const limites = [rng.elegir([2, 3, 4]), rng.elegir([6, 8, 10]), rng.elegir([15, 20, 25])];
  const terminales = rng.barajar(TERMINALES);
  const dobleSi = rng.azar(2, 3) ? condicionAleatoria(rng) : null;
  return { limites, terminales, dobleSi };
}

export const ohmios = (r) => r.mantisa * r.mult;

/** Bandas de color de una resistencia: [d1, d2, multiplicador, tolerancia]. */
export function bandas(r) {
  const d1 = Math.floor(r.mantisa / 10), d2 = r.mantisa % 10;
  const exp = r.mult === 10 ? 1 : 2;
  return [COLORES_BANDA[d1], COLORES_BANDA[d2], COLORES_BANDA[exp], 'dorado'];
}

/** Corriente en microamperios (entero) según lo visible y los bordes. */
export function corrienteUA(reglas, v, resistencias, bordes) {
  const total = resistencias.reduce((s, r) => s + ohmios(r), 0);
  const volt = reglas.dobleSi && evaluar(reglas.dobleSi, bordes) ? v * 2 : v;
  return Math.floor((volt * 1000000) / total);
}

/** Índice de rango (0..3) para una corriente en µA. */
export function rango(reglas, ua) {
  const [a, b, c] = reglas.limites.map((x) => x * 1000);
  if (ua < a) return 0;
  if (ua < b) return 1;
  if (ua < c) return 2;
  return 3;
}

/** Distancia relativa (en milésimas) al límite más cercano: para evitar casos ambiguos. */
export function margen(reglas, ua) {
  let m = Infinity;
  for (const l of reglas.limites) m = Math.min(m, Math.floor((Math.abs(ua - l * 1000) * 1000) / (l * 1000)));
  return m;
}

export function terminalCorrecto(reglas, v, resistencias, bordes) {
  return reglas.terminales[rango(reglas, corrienteUA(reglas, v, resistencias, bordes))];
}
