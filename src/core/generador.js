// Genera una bomba nueva: bordes, módulos por capa y cara, tiempo según la carga.
import { Rng } from './rng.js';
import { generarBordes } from './bordes.js';
import { construirReglas } from './reglas.js';
import { MODULOS, modulo } from '../modulos/registro.js';
import { VERSION_REGLAS } from '../version.js';
import { normalizarEdicion } from './semillas.js';

export const SLOTS_POR_CARA = 6; // rejilla 2×3 (o 3×2); en el frente, el slot 0 es el reloj

/** Parámetros de un nivel (con la partida personalizada aplicada encima). */
export function parametrosNivel(dif, nivel, personalizada) {
  const base = dif.niveles.find((n) => n.nivel === nivel);
  if (!base) throw new Error('Nivel inexistente ' + nivel);
  const p = { ...base, segTapa: dif.segTapa, segNucleo: dif.segNucleo, redondeoSeg: dif.redondeoSeg };
  if (personalizada) {
    if (personalizada.modulos) p.modulos = Math.max(1, Math.min(16, personalizada.modulos | 0));
    if (personalizada.errores) p.errores = Math.max(1, Math.min(9, personalizada.errores | 0));
    if (personalizada.segundos) p.segundosFijos = Math.max(60, Math.min(3600, personalizada.segundos | 0));
  }
  return p;
}

/** Tiempo total en segundos: carga × s_nivel + extras, redondeado a múltiplos de 15 s. */
export function calcularTiempo(carga, p, capas, conNucleo) {
  if (p.segundosFijos) return p.segundosFijos;
  const bruto = carga * p.segPorCarga + (capas - 1) * p.segTapa + (conNucleo ? p.segNucleo : 0);
  const r = p.redondeoSeg || 15;
  return Math.max(r, Math.round(bruto / r) * r);
}

/** Elige los tipos de módulo para la bomba. */
export function elegirModulos(rng, nivel, cantidad, p, firma = null) {
  const pool = MODULOS.filter((m) => m.tipo === 'normal' && m.nivelMinimo <= nivel);
  const conFirma = firma && pool.some((m) => m.id === firma) ? firma : null;
  let mejor = null;
  for (let intento = 0; intento < 60; intento++) {
    const elegidos = [];
    // Asegurar al menos un módulo propio del nivel, si existe.
    // El módulo firma del expediente aparece siempre que el nivel lo permita.
    if (conFirma) elegidos.push(conFirma);
    const nuevos = pool.filter((m) => m.nivelMinimo === nivel && m.id !== conFirma);
    if (nuevos.length && cantidad > elegidos.length + 1) elegidos.push(rng.elegir(nuevos).id);
    let bolsa = [];
    // Como mucho maxRep módulos del mismo tipo (2, o más si el catálogo es corto).
    const maxRep = Math.max(2, Math.ceil(cantidad / pool.length));
    while (elegidos.length < cantidad) {
      if (!bolsa.length) bolsa = rng.barajar(pool.map((m) => m.id));
      const id = bolsa.pop();
      if (elegidos.filter((x) => x === id).length >= maxRep) continue;
      elegidos.push(id);
    }
    const carga = elegidos.reduce((s, id) => s + modulo(id).peso, 0);
    mejor = { ids: rng.barajar(elegidos), carga };
    if (carga >= p.cargaMin && carga <= p.cargaMax) break;
  }
  return mejor;
}

function repartirEnCapas(n, capas) {
  const tam = [];
  for (let i = 0; i < capas; i++) tam.push(Math.floor(n / capas) + (i < n % capas ? 1 : 0));
  return tam;
}

/**
 * @param {{exp:number, nivel:number, edicion:string, semillaBomba:string, personalizada?:any, dif:any, firma?:string|null}} o
 */
export function generarPartida(o) {
  const edicion = normalizarEdicion(o.edicion);
  const p = parametrosNivel(o.dif, o.nivel, o.personalizada);
  const reglas = construirReglas(o.exp, o.nivel, edicion);
  const rng = new Rng('CL|bomba|' + o.semillaBomba);
  const bordes = generarBordes(rng.hijo('bordes'));
  const { ids, carga } = elegirModulos(rng.hijo('modulos'), o.nivel, p.modulos, p, o.firma || null);
  const capas = Math.max(1, Math.min(p.capas, ids.length));
  const conNucleo = !!p.nucleo && MODULOS.some((m) => m.id === 'nucleo');

  // Needies (si el nivel los usa y existen en el registro).
  const neediesDisp = MODULOS.filter((m) => m.tipo === 'needy' && m.nivelMinimo <= o.nivel);
  const rngN = rng.hijo('needies');
  const nNeedies = neediesDisp.length ? rngN.rango(p.needies[0], p.needies[1]) : 0;
  // Sin repetir tipo mientras alcancen (dos válvulas a la vez solo confunden).
  const idsNeedies = [];
  let bolsaN = [];
  for (let i = 0; i < nNeedies; i++) {
    if (!bolsaN.length) bolsaN = rngN.barajar(neediesDisp.map((m) => m.id));
    idsNeedies.push(bolsaN.pop());
  }

  // Slots ocupados por needies (fijos en todas las capas).
  const usados = { frente: new Set([0]), atras: new Set() };
  const modulos = [];
  let uid = 0;
  const caraNeedy = p.usarTrasera ? 'atras' : 'frente';
  for (const id of idsNeedies) {
    let cara = caraNeedy, slot = SLOTS_POR_CARA - 1;
    while (usados[cara].has(slot) && slot > 0) slot--;
    if (usados[cara].has(slot)) { cara = cara === 'frente' ? 'atras' : 'frente'; slot = SLOTS_POR_CARA - 1; while (usados[cara].has(slot)) slot--; }
    usados[cara].add(slot);
    modulos.push({ uid: 'm' + uid++, id, capa: 0, cara, slot, estado: null });
  }

  const tam = repartirEnCapas(ids.length, capas);
  let k = 0;
  for (let c = 1; c <= capas; c++) {
    const libres = {
      frente: [1, 2, 3, 4, 5].filter((s) => !usados.frente.has(s)),
      atras: [0, 1, 2, 3, 4, 5].filter((s) => !usados.atras.has(s)),
    };
    for (let j = 0; j < tam[c - 1]; j++) {
      let cara = p.usarTrasera ? (j % 2 === 0 ? 'frente' : 'atras') : 'frente';
      if (!libres[cara].length) cara = cara === 'frente' ? 'atras' : 'frente';
      const slot = libres[cara].shift();
      if (slot === undefined) throw new Error('No caben los módulos de la capa ' + c);
      modulos.push({ uid: 'm' + uid++, id: ids[k++], capa: c, cara, slot, estado: null });
    }
  }
  if (conNucleo) modulos.push({ uid: 'm' + uid++, id: 'nucleo', capa: capas + 1, cara: 'frente', slot: 2, estado: null });

  const partida = {
    v: VERSION_REGLAS,
    exp: o.exp, nivel: o.nivel, edicion, semillaBomba: o.semillaBomba, personalizada: o.personalizada || null,
    fase: 'lectura',
    bordes,
    capas, capaActual: 1, conNucleo,
    modulos,
    tapas: [],
    carga,
    tiempoTotalMs: calcularTiempo(carga, p, capas, conNucleo) * 1000,
    maxErrores: p.errores,
    preguntasNucleo: p.preguntasNucleo || 0,
    aceleracionPermil: p.aceleracionPermil,
    lecturaMs: p.lecturaSeg * 1000,
    lectura: null,
    reloj: null,
    errores: 0,
    ordenResueltos: [],
    log: [],
    memoria: {},
    fin: null,
  };
  // Instancias
  for (const m of modulos) {
    const def = modulo(m.id);
    m.estado = def.generarInstancia(rng.hijo('inst:' + m.uid), reglas.porModulo[m.id], { bordes, partida });
  }
  // Tapas entre capas (las agrega el módulo de tornillos si existe).
  const tapaDef = MODULOS.find((m) => m.tipo === 'tapa');
  if (tapaDef) {
    for (let c = 1; c < capas; c++) {
      partida.tapas.push({ uid: 't' + c, id: tapaDef.id, capa: c, estado: tapaDef.generarInstancia(rng.hijo('tapa:' + c), reglas.porModulo[tapaDef.id], { bordes, partida }) });
    }
  }
  return partida;
}
