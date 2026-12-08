// Núcleo / Interrogatorio: códigos de pregunta generados por semilla.

/** Todas las claves de recuerdo posibles (en orden fijo; las nuevas se agregan al final). */
export const CLAVES = [
  'cables.color', 'cables.cantidad', 'pulsador.palabra', 'pulsador.color', 'glifos.primera',
  'homofonos.pantalla2', 'registro.etiqueta3', 'laberinto.filaMeta',
  'global.erroresCapa2', 'global.primero',
  'resistencias.voltaje', 'telegrafo.palabra', 'combinacion.palabra',
];

/** Módulo del que depende cada clave (para mostrar solo las del nivel). */
export const MODULO_DE = (clave) => ({ cables: 'cables', pulsador: 'pulsador', glifos: 'glifos', homofonos: 'homofonos', registro: 'registro_etapas', laberinto: 'laberinto', resistencias: 'resistencias', telegrafo: 'telegrafo', combinacion: 'combinacion' }[clave.split('.')[0]] || null);

export function generarReglas(rng) {
  const usados = new Set();
  const codigos = {};
  for (const c of CLAVES) {
    const r = rng.hijo(c);
    let n = 10 + r.int(90);
    while (usados.has(n)) n = n >= 99 ? 10 : n + 1;
    usados.add(n);
    codigos[c] = 'R-' + n;
  }
  return { codigos };
}
