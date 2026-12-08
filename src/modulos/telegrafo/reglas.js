// Telégrafo: una luz repite una palabra en Morse; hay que sintonizar su frecuencia y transmitir.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
};

export const PALABRAS = [
  'CALOR', 'CAMPO', 'CERCA', 'CIMA', 'COBRE', 'CORTO', 'DATOS', 'FARO', 'FILO', 'FONDO', 'GRANO', 'HIELO', 'HUMO', 'LENTO',
  'LLAVE', 'LOMA', 'MANTO', 'MARCO', 'METAL', 'NIEBLA', 'NUBE', 'ONDA', 'PALMA', 'PASO', 'PERLA', 'PISTA', 'PLOMO', 'POLVO',
  'PUNTO', 'RAYO', 'RUIDO', 'SALTO', 'SOMBRA', 'TECLA', 'TIERRA', 'TORRE', 'TRAMA', 'VAPOR', 'VELA', 'VIDRIO', 'ZONA', 'BRASA',
];

export const N_FREC = 20; // 3,505 … 3,600 MHz
export const textoFrec = (i) => '3.' + String(505 + i * 5);

export function generarReglas(rng) {
  const palabras = rng.muestra(PALABRAS, 16);
  const frecs = rng.muestra(Array.from({ length: N_FREC }, (_, i) => i), 16);
  const filas = palabras.map((p, i) => ({ palabra: p, frec: frecs[i] }));
  const corrimientoSi = rng.azar(1, 2) ? condicionAleatoria(rng) : null;
  return { filas, corrimientoSi };
}

/** Índice de frecuencia correcto para la palabra mostrada. */
export function frecCorrecta(reglas, palabra, bordes) {
  let i = reglas.filas.findIndex((f) => f.palabra === palabra);
  if (i < 0) return -1;
  if (reglas.corrimientoSi && evaluar(reglas.corrimientoSi, bordes)) i = (i + 1) % reglas.filas.length;
  return reglas.filas[i].frec;
}

// Tiempos en unidades de 280 ms: punto 1, raya 3, pausa interna 1, entre letras 3, al final 8.
export const UNIDAD_MS = 280;
export function secuencia(palabra) {
  const s = []; // pares [encendido, unidades]
  for (const letra of palabra) {
    const cod = MORSE[letra];
    for (let k = 0; k < cod.length; k++) {
      s.push([true, cod[k] === '.' ? 1 : 3]);
      s.push([false, k === cod.length - 1 ? 3 : 1]);
    }
  }
  s[s.length - 1][1] = 8;
  return s;
}

/** Estado de la luz en el instante t (ms): encendida y cuánto le queda a ese tramo. */
export function pulso(palabra, t) {
  const sec = secuencia(palabra);
  const total = sec.reduce((a, x) => a + x[1], 0) * UNIDAD_MS;
  let r = ((t % total) + total) % total;
  for (const [on, u] of sec) { r -= u * UNIDAD_MS; if (r < 0) return { on, quedaMs: -r }; }
  return { on: false, quedaMs: 0 };
}

export const luzEncendida = (palabra, t) => pulso(palabra, t).on;
