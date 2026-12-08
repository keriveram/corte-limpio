// Módulo Telégrafo: Morse con palabras en español y un dial de frecuencias.
import { generarReglas, frecCorrecta, N_FREC, pulso, textoFrec } from './reglas.js';
import { paginaManual, apendice } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

export default {
  id: 'telegrafo', nombre: 'telegrafo', peso: 2, nivelMinimo: 3, tipo: 'normal',
  clavesRecuerdo: ['telegrafo.palabra'],
  generarReglas,
  paginaManual,
  apendice,
  generarInstancia(rng, reglas) {
    const fila = rng.elegir(reglas.filas);
    return { palabra: fila.palabra, frec: rng.int(N_FREC), fase0: rng.int(4000), apretado: null, resuelto: false, errorEn: 0 };
  },
  visible(estado) { return { palabra: estado.palabra, frec: estado.frec }; },
  dibujar,
  zonas,
  alCargar(estado) { estado.apretado = null; },
  /** Pitido Morse mientras el módulo está ampliado: duración del tramo encendido, o 0. */
  pitido(estado, ahora) {
    if (estado.resuelto) return 0;
    const p = pulso(estado.palabra, ahora - estado.fase0);
    return p.on ? p.quedaMs : 0;
  },
  accion(estado, idZona, evento, ctx) {
    if (estado.resuelto) return { estado, resultado: 'nada' };
    if (evento.tipo !== 'abajo') { estado.apretado = null; return { estado, resultado: 'nada' }; }
    estado.apretado = idZona;
    if (idZona === 'izq') { estado.frec = Math.max(0, estado.frec - 1); return { estado, resultado: 'nada', sonido: 'tecla' }; }
    if (idZona === 'der') { estado.frec = Math.min(N_FREC - 1, estado.frec + 1); return { estado, resultado: 'nada', sonido: 'tecla' }; }
    const bien = frecCorrecta(ctx.reglas, estado.palabra, ctx.bordes);
    return { estado, resultado: estado.frec === bien ? 'resuelto' : 'error', sonido: 'morse' };
  },
  solucionar(visible, reglas, bordes) {
    const meta = frecCorrecta(reglas, visible.palabra, bordes);
    const pasos = [];
    const d = meta - visible.frec;
    for (let i = 0; i < Math.abs(d); i++) pasos.push({ zona: d > 0 ? 'der' : 'izq', evento: { tipo: 'abajo' }, esperaMs: 150 }, { zona: d > 0 ? 'der' : 'izq', evento: { tipo: 'arriba' }, esperaMs: 100 });
    pasos.push({ zona: 'tx', evento: { tipo: 'abajo' } });
    return pasos;
  },
  fesDeErratas(reglas, rng) {
    const r = structuredClone(reglas);
    const [i, j] = rng.muestra(r.filas.map((_, k) => k), 2);
    [r.filas[i].frec, r.filas[j].frec] = [r.filas[j].frec, r.filas[i].frec];
    return { reglas: r, nota: { clave: 'erratas.telegrafo', p: { a: r.filas[i].palabra, fa: textoFrec(r.filas[i].frec), b: r.filas[j].palabra, fb: textoFrec(r.filas[j].frec) } } };
  },
  recuerdos(estado, rng, reglas) {
    const universo = reglas ? reglas.filas.map((f) => f.palabra) : [estado.palabra, 'FARO', 'NUBE', 'PLOMO', 'VAPOR'];
    return [{ clave: 'telegrafo.palabra', respuesta: estado.palabra, opciones: opcionesCon(estado.palabra, universo, rng) }];
  },
};
