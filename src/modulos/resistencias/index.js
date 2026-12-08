// Módulo Banco de resistencias (guiño a la física).
import { generarReglas, terminalCorrecto, corrienteUA, margen, rango, MANTISAS, MULTIPLICADORES, VOLTAJES, TERMINALES } from './reglas.js';
import { paginaManual, apendice } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

export default {
  id: 'resistencias', nombre: 'resistencias', peso: 2, nivelMinimo: 3, tipo: 'normal',
  clavesRecuerdo: ['resistencias.voltaje'],
  generarReglas,
  paginaManual,
  apendice,
  generarInstancia(rng, reglas, bomba) {
    const objetivo = rng.int(4); // rango buscado: así los cuatro bornes salen con la misma frecuencia
    for (let i = 0; i < 4000; i++) {
      const resistencias = [0, 1, 2].map(() => ({ mantisa: rng.elegir(MANTISAS), mult: rng.elegir(MULTIPLICADORES) }));
      const voltaje = rng.elegir(VOLTAJES);
      const ua = corrienteUA(reglas, voltaje, resistencias, bomba.bordes);
      if (margen(reglas, ua) < 150) continue; // al menos 15 % lejos de cualquier límite
      if (i < 3000 && rango(reglas, ua) !== objetivo) continue;
      return { voltaje, resistencias, etiquetas: rng.barajar(TERMINALES), puenteado: -1, resuelto: false, errorEn: 0 };
    }
    throw new Error('No se pudo generar un banco de resistencias claro');
  },
  visible(estado) { return { voltaje: estado.voltaje, resistencias: estado.resistencias.map((r) => ({ ...r })), etiquetas: estado.etiquetas.slice() }; },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    estado.puenteado = i;
    const bien = terminalCorrecto(ctx.reglas, estado.voltaje, estado.resistencias, ctx.bordes);
    return { estado, resultado: estado.etiquetas[i] === bien ? 'resuelto' : 'error', sonido: 'corte' };
  },
  solucionar(visible, reglas, bordes) {
    const letra = terminalCorrecto(reglas, visible.voltaje, visible.resistencias, bordes);
    return [{ zona: 't' + visible.etiquetas.indexOf(letra), evento: { tipo: 'abajo' } }];
  },
  recuerdos(estado, rng) {
    const v = estado.voltaje + ' V';
    return [{ clave: 'resistencias.voltaje', respuesta: v, opciones: opcionesCon(v, VOLTAJES.map((x) => x + ' V'), rng) }];
  },
  fesDeErratas(reglas, rng) {
    const r = structuredClone(reglas);
    const i = rng.int(4); let j = rng.int(4); if (j === i) j = (i + 1) % 4;
    [r.terminales[i], r.terminales[j]] = [r.terminales[j], r.terminales[i]];
    return { reglas: r, nota: { clave: 'erratas.resistencias', p: { a: reglas.terminales[i], b: reglas.terminales[j] } } };
  },
};
