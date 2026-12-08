// Pantalla de homófonos: la pantalla dice qué botón leer; la palabra de ese botón dice cuál presionar.

/** Palabras que puede mostrar la pantalla ('' = pantalla vacía). */
export const PALABRAS_PANTALLA = [
  'HAY', 'AHÍ', 'AY', 'HAYA', 'HALLA', 'ALLÁ', 'AYA', 'TUVO', 'TUBO', 'VACA', 'BACA', 'VOTAR', 'BOTAR',
  'CASA', 'CAZA', 'CIERRA', 'SIERRA', 'VES', 'VEZ', 'HOLA', 'OLA', 'SÍ', 'SI', 'TÉ', 'TE', 'AÚN', 'AUN',
  'HECHO', 'ECHO', 'VALLA', 'VAYA', 'BAYA', 'RALLAR', 'RAYAR', 'COCER', 'COSER', 'HASTA', 'ASTA', 'A VER', 'HABER',
  'NADA', 'VACÍO', 'ESPACIO', 'LETRA', 'AQUÍ', 'ESO', 'ESTO', 'PRESIONE', '',
];

/** Palabras que pueden llevar los botones. */
export const PALABRAS_BOTON = [
  'HAY', 'AHÍ', 'AY', 'HAYA', 'HALLA', 'ALLÁ', 'VALLA', 'VAYA', 'BAYA', 'CASA', 'CAZA', 'VES', 'VEZ', 'TUVO',
  'TUBO', 'HECHO', 'ECHO', 'SÍ', 'SI', 'AÚN', 'AUN', 'COCER', 'COSER', 'HOLA', 'OLA', 'ESO', 'ESTO', 'NADA',
];

export const POSICIONES6 = ['arribaIzq', 'arribaDer', 'medioIzq', 'medioDer', 'abajoIzq', 'abajoDer'];
export const LARGO_LISTA = 12;

export function generarReglas(rng) {
  const leer = {};
  for (const w of PALABRAS_PANTALLA) leer[w] = rng.int(6);
  const listas = {};
  for (const w of PALABRAS_BOTON) {
    const otras = rng.muestra(PALABRAS_BOTON.filter((x) => x !== w), LARGO_LISTA - 1);
    // La propia palabra va en la lista (garantiza respuesta), en una posición al azar de la segunda mitad o antes.
    otras.splice(rng.int(LARGO_LISTA), 0, w);
    listas[w] = otras;
  }
  return { leer, listas };
}

/** Índice del botón a presionar en una etapa. */
export function botonCorrecto(reglas, pantalla, botones) {
  const pos = reglas.leer[pantalla];
  const palabra = botones[pos];
  const lista = reglas.listas[palabra];
  for (const w of lista) {
    const i = botones.indexOf(w);
    if (i >= 0) return i;
  }
  throw new Error('Lista de homófonos sin respuesta');
}
