// Bordes de la bomba: datos en las caras laterales, trasera y superior que las reglas cruzan.
// Todo lo que aparece aquí se dibuja visible en la bomba (regla de equidad).

export const LETRAS_SERIE = 'ABCDEFGHJKLMNPRSTUVXZ'; // sin I, O, Q, W, Y (se confunden con 1, 0...)
export const VOCALES_SERIE = 'AEU';
export const DIGITOS = '0123456789';

/** Puertos inventados, con forma reconocible (se dibujan en render y en el manual). */
export const PUERTOS = ['peine', 'tridente', 'medialuna', 'escalera', 'ojo', 'cuna'];

/** Indicadores: etiquetas de 3 letras inventadas. */
export const INDICADORES = ['TRN', 'GAS', 'PRC', 'VLT', 'MRC', 'BRZ', 'CND', 'FLX', 'RMP', 'DSG'];

/** Fabricantes: calcomanía con figura y color. */
export const FABRICANTES = [
  { id: 'cuna', figura: 'triangulo', lados: 3, color: 'rojo' },
  { id: 'omega', figura: 'cuadrado', lados: 4, color: 'azul' },
  { id: 'andes', figura: 'pentagono', lados: 5, color: 'verde' },
  { id: 'samper', figura: 'hexagono', lados: 6, color: 'amarillo' },
  { id: 'roa', figura: 'rombo', lados: 4, color: 'blanco' },
];

/**
 * @typedef {Object} Bordes
 * @property {string} serie
 * @property {Array<'AA'|'D'>} portapilas  Cada portapilas AA lleva 2 pilas; cada D lleva 1.
 * @property {string[]} puertos
 * @property {Array<{etiqueta:string, encendido:boolean}>} indicadores
 * @property {string} fabricante
 * @property {number} mes
 * @property {number} anio
 */

/** @param {import('./rng.js').Rng} rng @returns {Bordes} */
export function generarBordes(rng) {
  // Serie: 6 caracteres, al menos 2 letras, termina en dígito.
  let serie = '';
  const tipos = rng.barajar([1, 1, 0, 0, 0]); // 2 letras seguras + resto al azar
  for (let i = 0; i < 5; i++) {
    const letra = tipos[i] === 1 || rng.azar(1, 3);
    serie += letra ? rng.elegir(LETRAS_SERIE) : rng.elegir(DIGITOS);
  }
  serie += rng.elegir(DIGITOS);

  const nPorta = rng.ponderado([0, 1, 2, 3], [2, 4, 4, 2]);
  const portapilas = [];
  for (let i = 0; i < nPorta; i++) portapilas.push(rng.azar(1, 2) ? 'AA' : 'D');

  const nPuertos = rng.ponderado([0, 1, 2, 3, 4], [2, 4, 4, 3, 1]);
  const puertos = rng.muestra(PUERTOS, nPuertos);

  const nInd = rng.ponderado([0, 1, 2, 3], [1, 3, 4, 3]);
  const indicadores = rng.muestra(INDICADORES, nInd).map((etiqueta) => ({ etiqueta, encendido: rng.azar(1, 2) }));

  const fabricante = rng.elegir(FABRICANTES).id;
  const mes = rng.rango(1, 12);
  const anio = rng.rango(1971, 1999);
  return { serie, portapilas, puertos, indicadores, fabricante, mes, anio };
}

// ---- Atributos derivados (los usan las reglas) ----
export const pilas = (b) => b.portapilas.reduce((s, p) => s + (p === 'AA' ? 2 : 1), 0);
export const pilasAA = (b) => b.portapilas.filter((p) => p === 'AA').length * 2;
export const pilasD = (b) => b.portapilas.filter((p) => p === 'D').length;
export const ultimoDigito = (b) => Number(b.serie[b.serie.length - 1]);
export const primerDigito = (b) => { for (const c of b.serie) if (DIGITOS.includes(c)) return Number(c); return 0; };
export const serieTieneVocal = (b) => [...b.serie].some((c) => VOCALES_SERIE.includes(c));
export const sumaDigitosSerie = (b) => [...b.serie].reduce((s, c) => s + (DIGITOS.includes(c) ? Number(c) : 0), 0);
export const letrasSerie = (b) => [...b.serie].filter((c) => LETRAS_SERIE.includes(c)).length;
export const tienePuerto = (b, p) => b.puertos.includes(p);
export const indicadorEncendido = (b, e) => b.indicadores.some((i) => i.etiqueta === e && i.encendido);
export const indicadorPresente = (b, e) => b.indicadores.some((i) => i.etiqueta === e);
export const nEncendidos = (b) => b.indicadores.filter((i) => i.encendido).length;
export const nApagados = (b) => b.indicadores.filter((i) => !i.encendido).length;
export const fabricanteDe = (b) => FABRICANTES.find((f) => f.id === b.fabricante);
export const ladosFabricante = (b) => fabricanteDe(b).lados;
