// Condiciones sobre los bordes de la bomba. Son datos (tipo + parámetros): se evalúan aquí
// y se redactan con i18n en el manual. Así el texto y la lógica nunca se separan.
import * as B from './bordes.js';
import { t, tr } from '../i18n/i18n.js';

/** @typedef {{tipo: string, k?: number, x?: string}} Condicion */

const EVAL = {
  serieImpar: (b) => B.ultimoDigito(b) % 2 === 1,
  seriePar: (b) => B.ultimoDigito(b) % 2 === 0,
  serieVocal: (b) => B.serieTieneVocal(b),
  serieSinVocal: (b) => !B.serieTieneVocal(b),
  pilasMas: (b, c) => B.pilas(b) > c.k,
  pilasMenos: (b, c) => B.pilas(b) < c.k,
  hayPilaD: (b) => B.pilasD(b) > 0,
  hayPilaAA: (b) => B.pilasAA(b) > 0,
  puerto: (b, c) => B.tienePuerto(b, c.x),
  sinPuerto: (b, c) => !B.tienePuerto(b, c.x),
  puertosMas: (b, c) => b.puertos.length > c.k,
  indEncendido: (b, c) => B.indicadorEncendido(b, c.x),
  indPresente: (b, c) => B.indicadorPresente(b, c.x),
  masEncendidos: (b) => B.nEncendidos(b) > B.nApagados(b),
  fabricante: (b, c) => b.fabricante === c.x,
  ladosMas: (b, c) => B.ladosFabricante(b) > c.k,
  mesPar: (b) => b.mes % 2 === 0,
  anioAntes: (b, c) => b.anio < c.k,
  sumaSerieMas: (b, c) => B.sumaDigitosSerie(b) > c.k,
};

/** @param {Condicion} c @param {B.Bordes} b */
export function evaluar(c, b) {
  const f = EVAL[c.tipo];
  if (!f) throw new Error('Condición desconocida: ' + c.tipo);
  return !!f(b, c);
}

/** Texto en el manual (minúsculas, sin punto final). */
export function textoCondicion(c) {
  const p = { k: c.k ?? '', x: c.x ?? '' };
  if (c.tipo === 'puerto' || c.tipo === 'sinPuerto') p.x = t('puertos.' + c.x);
  if (c.tipo === 'fabricante') p.x = t('fabricantes.' + c.x + '.nombre');
  if (c.k === 1 && tr('cond.' + c.tipo + '1')) return t('cond.' + c.tipo + '1', p);
  return t('cond.' + c.tipo, p);
}

/**
 * Condición al azar con probabilidad razonable (ni casi siempre ni casi nunca).
 * @param {import('./rng.js').Rng} rng
 * @param {string[]} [excluir] tipos a evitar
 * @returns {Condicion}
 */
export function condicionAleatoria(rng, excluir = []) {
  const opciones = [
    ['serieImpar', 3], ['seriePar', 2], ['serieVocal', 3], ['serieSinVocal', 2],
    ['pilasMas', 3], ['pilasMenos', 2], ['hayPilaD', 2], ['hayPilaAA', 2],
    ['puerto', 4], ['sinPuerto', 1], ['puertosMas', 2],
    ['indEncendido', 1], ['indPresente', 2], ['masEncendidos', 2],
    ['fabricante', 1], ['ladosMas', 2], ['mesPar', 2], ['anioAntes', 2], ['sumaSerieMas', 2],
  ].filter(([tipo]) => !excluir.includes(tipo));
  const tipo = rng.ponderado(opciones.map((o) => o[0]), opciones.map((o) => o[1]));
  switch (tipo) {
    case 'pilasMas': return { tipo, k: rng.rango(1, 3) };
    case 'pilasMenos': return { tipo, k: rng.rango(2, 3) };
    case 'puerto': case 'sinPuerto': return { tipo, x: rng.elegir(B.PUERTOS) };
    case 'puertosMas': return { tipo, k: rng.rango(1, 2) };
    case 'indEncendido': case 'indPresente': return { tipo, x: rng.elegir(B.INDICADORES) };
    case 'fabricante': return { tipo, x: rng.elegir(B.FABRICANTES).id };
    case 'ladosMas': return { tipo, k: rng.elegir([3, 4]) };
    case 'anioAntes': return { tipo, k: rng.elegir([1980, 1985, 1990]) };
    case 'sumaSerieMas': return { tipo, k: rng.rango(10, 16) };
    default: return { tipo };
  }
}
