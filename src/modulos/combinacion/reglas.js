// Cerradura de rodillos: 5 rodillos de 6 letras; solo una palabra de la lista del manual se puede formar.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';
import { porTexto } from '../../core/rng.js';

export const PALABRAS = [
  'ACERO', 'AGUJA', 'ALTAR', 'AMIGO', 'ANCLA', 'ARENA', 'BARCO', 'BOLSA', 'BRAZO', 'CABLE', 'CANTO', 'CARGA', 'CEBRA',
  'CINTA', 'CLAVO', 'COFRE', 'CUEVA', 'DARDO', 'DIQUE', 'DUELO', 'FIBRA', 'FLOTA', 'FUEGO', 'GANSO', 'GOLPE', 'GRIFO',
  'HACHA', 'HORNO', 'JAULA', 'LABIO', 'LENTE', 'LIBRO', 'LUNES', 'MANGO', 'MOTOR', 'MUELA', 'NOCHE', 'ORUGA', 'PALCO',
  'PIEZA', 'PLAZA', 'PRISA', 'QUESO', 'RADIO', 'RAMPA', 'REGLA', 'RELOJ', 'RIEGO', 'SABLE', 'SELLO', 'SIGLO', 'SUELO',
  'TABLA', 'TECHO', 'TIMON', 'TRIGO', 'TUMBA', 'VALLE', 'VERDE', 'ZORRO',
];
export const LETRAS = 'ABCDEFGHIJLMNOPQRSTUVZ';
export const POR_RODILLO = 6;

export function generarReglas(rng) {
  const lista = rng.muestra(PALABRAS, 30).sort(porTexto);
  const alReves = rng.azar(1, 2) ? condicionAleatoria(rng) : null;
  return { lista, alReves };
}

export const invertida = (reglas, bordes) => !!(reglas.alReves && evaluar(reglas.alReves, bordes));
/** Lo que hay que formar en los rodillos (de izquierda a derecha) para una palabra. */
export const aFormar = (palabra, inv) => (inv ? palabra.split('').reverse().join('') : palabra);

export function formable(rodillos, palabra, inv) {
  const w = aFormar(palabra, inv);
  return rodillos.every((r, i) => r.includes(w[i]));
}

/** Palabras de la lista que se pueden formar con estos rodillos. */
export function candidatas(reglas, rodillos, bordes) {
  const inv = invertida(reglas, bordes);
  return reglas.lista.filter((p) => formable(rodillos, p, inv));
}
