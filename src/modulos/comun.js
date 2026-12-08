// Utilidades compartidas por los módulos.

/** Estado del LED de un módulo según su estado y el tiempo. */
export function ledDe(estado, t) {
  if (estado.resuelto) return 'resuelto';
  if (estado.errorEn && t - estado.errorEn < 900) return 'error';
  return 'apagado';
}

/** Opciones para preguntas del núcleo: la correcta más distractores, en orden estable. */
export function opcionesCon(correcta, universo, rng, n = 4) {
  const otros = rng.barajar(universo.filter((x) => String(x) !== String(correcta))).slice(0, n - 1);
  return rng.barajar([correcta, ...otros]).map(String);
}
