// Núcleo / Interrogatorio final: preguntas sobre lo que pasó antes en la misma partida.
import { generarReglas, CLAVES } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { Rng } from '../../core/rng.js';

export default {
  id: 'nucleo', nombre: 'nucleo', peso: 0, nivelMinimo: 3, tipo: 'final',
  clavesRecuerdo: [],
  multietapa: true,
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    return { semilla: 'nuc' + rng.u32().toString(36), preguntas: [], actual: 0, resuelto: false, errorEn: 0, hundido: -1, hundidoEn: 0 };
  },
  /** Al aparecer, elige las preguntas entre los recuerdos disponibles. */
  alAparecer(estado, ctx) {
    const disponibles = ctx.recuerdos().filter((r) => CLAVES.includes(r.clave));
    const rng = new Rng(estado.semilla);
    const n = Math.max(1, Math.min(ctx.partida.preguntasNucleo || 2, disponibles.length));
    estado.preguntas = rng.muestra(disponibles, n).map((r) => ({
      clave: r.clave, codigo: ctx.reglas.codigos[r.clave], opciones: r.opciones, respuesta: r.respuesta, traducir: r.traducir || null,
    }));
    estado.actual = 0;
    if (!estado.preguntas.length) estado.resuelto = true;
  },
  visible(estado) {
    const q = estado.preguntas[estado.actual];
    return q ? { codigo: q.codigo, opciones: q.opciones.slice() } : { codigo: null, opciones: [] };
  },
  dibujar,
  zonas,
  accion(estado, idZona, evento) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const q = estado.preguntas[estado.actual];
    if (!q) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    estado.hundido = i; estado.hundidoEn = Date.now();
    if (q.opciones[i] !== q.respuesta) return { estado, resultado: 'error', sonido: 'tecla' };
    estado.actual++;
    if (estado.actual >= estado.preguntas.length) return { estado, resultado: 'resuelto', sonido: 'tecla' };
    return { estado, resultado: 'ok', sonido: 'tecla' };
  },
  /** El solucionador del núcleo usa la memoria de la partida (lo que el equipo anotó). */
  solucionar(visible, reglas, bordes, partida) {
    const clave = Object.keys(reglas.codigos).find((k) => reglas.codigos[k] === visible.codigo);
    const recuerdo = partida.__recuerdos().find((r) => r.clave === clave);
    return [{ zona: 'o' + visible.opciones.indexOf(recuerdo.respuesta), evento: { tipo: 'abajo' } }];
  },
  recuerdos() { return []; },
};
