// Código de verificación de 4 caracteres que ambos jugadores se dicen en voz alta.
import { cyrb128 } from './rng.js';
import { VERSION_REGLAS } from '../version.js';
import { normalizarEdicion } from './semillas.js';

// Alfabeto sin pares que se confunden al dictarlos (B/V, C/S/Z, N/M, O/0, I/1/L, G/J, Q, U, W, Y, 5/S, 8/B).
export const ALFABETO_VERIF = 'ADEFHKMPRTX234679';

export function codigoVerificacion(exp, nivel, edicion, version = VERSION_REGLAS) {
  const h = cyrb128(`CL|verif|v${version}|e${exp}|n${nivel}|ed:${normalizarEdicion(edicion) || '-'}`);
  const n = ALFABETO_VERIF.length;
  const c = [h[0] % n, h[1] % n, h[2] % n, h[3] % n].map((i) => ALFABETO_VERIF[i]);
  return `${c[0]}${c[1]}-${c[2]}${c[3]}`;
}
