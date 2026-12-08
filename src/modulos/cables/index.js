// Módulo Cableado.
import { generarReglas, resolverCables, COLORES_CABLE } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

/** @type {import('../registro.js').DefinicionModulo} */
export default {
  id: 'cables', nombre: 'cables', peso: 1, nivelMinimo: 1, tipo: 'normal',
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    const n = rng.rango(3, 6);
    const cables = [];
    for (let i = 0; i < n; i++) {
      const color = rng.elegir(COLORES_CABLE);
      const franja = rng.azar(1, 5) ? rng.elegir(COLORES_CABLE.filter((c) => c !== color)) : null;
      cables.push({ color, franja });
    }
    return { cables, cortados: cables.map(() => false), resuelto: false, errorEn: 0, cortadoCorrecto: -1 };
  },
  visible(estado) {
    return { cables: estado.cables.map((c) => ({ color: c.color, franja: c.franja })), cortados: estado.cortados.slice() };
  },
  dibujar,
  zonas,
  alCargar(estado) { estado.corte = null; },
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    if (estado.cortados[i]) return { estado, resultado: 'nada' };
    estado.cortados[i] = true;
    estado.corte = { i, en: ctx.ahora };
    const { indice } = resolverCables(ctx.reglas, estado.cables, ctx.bordes);
    if (i === indice) {
      estado.cortadoCorrecto = i;
      return { estado, resultado: 'resuelto', sonido: 'corte' };
    }
    return { estado, resultado: 'error', sonido: 'corte' };
  },
  solucionar(visible, reglas, bordes) {
    const { indice } = resolverCables(reglas, visible.cables, bordes);
    return [{ zona: 'c' + indice, evento: { tipo: 'abajo' } }];
  },
  recuerdos(estado, rng) {
    if (estado.cortadoCorrecto < 0) return [];
    const c = estado.cables[estado.cortadoCorrecto];
    return [
      { clave: 'cables.color', pregunta: 'cables.color', respuesta: c.color, opciones: opcionesCon(c.color, COLORES_CABLE, rng), traducir: 'comun.color.' },
      { clave: 'cables.cantidad', pregunta: 'cables.cantidad', respuesta: String(estado.cables.length), opciones: ['3', '4', '5', '6'] },
    ];
  },
};
