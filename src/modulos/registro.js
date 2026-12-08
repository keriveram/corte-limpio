// Registro central de módulos. Agregar un módulo = crear su carpeta e importarlo aquí (una línea).
import cables from './cables/index.js';
import pulsador from './pulsador/index.js';
import glifos from './glifos/index.js';
import homofonos from './homofonos/index.js';
import registroEtapas from './registro_etapas/index.js';
import laberinto from './laberinto/index.js';
import tornillos from './tornillos/index.js';
import resistencias from './resistencias/index.js';
import telegrafo from './telegrafo/index.js';
import combinacion from './combinacion/index.js';
import valvula from './valvula/index.js';
import condensador from './condensador/index.js';
import nucleo from './nucleo/index.js';

/**
 * @typedef {Object} DefinicionModulo
 * @property {string} id
 * @property {string} nombre       clave i18n en modulos.<nombre>
 * @property {number} peso         carga para el balance
 * @property {number} nivelMinimo
 * @property {'normal'|'needy'|'final'|'tapa'} tipo
 * @property {(rng: any, ctx?: any) => any} generarReglas
 * @property {(reglas: any, ctx: any) => string} paginaManual
 * @property {(rng: any, reglas: any, bomba: any) => any} generarInstancia
 * @property {(estado: any) => any} visible
 * @property {(estado: any, pintor: any, t: number, ctx?: any) => void} dibujar
 * @property {(estado: any) => Array<{id:string,x:number,y:number,w:number,h:number}>} zonas
 * @property {(estado: any, idZona: string, evento: any, ctx: any) => {estado:any, resultado:string, sonido?:string}} accion
 * @property {(visible: any, reglas: any, bordes: any) => any[]} solucionar
 * @property {(estado: any, rng: any) => any[]} recuerdos
 */

/** @type {DefinicionModulo[]} */
export const MODULOS = [
  cables,
  pulsador,
  glifos,
  homofonos,
  registroEtapas,
  laberinto,
  tornillos,
  resistencias,
  telegrafo,
  combinacion,
  valvula,
  condensador,
  nucleo,
];

export const porId = Object.fromEntries(MODULOS.map((m) => [m.id, m]));

export function modulo(id) {
  const m = porId[id];
  if (!m) throw new Error('Módulo desconocido: ' + id);
  return m;
}
