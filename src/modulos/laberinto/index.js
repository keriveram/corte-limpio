// Módulo Laberinto ciego.
import { generarReglas, puedeMover, mover, ruta, mapasCon, N } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';

export default {
  id: 'laberinto', nombre: 'laberinto', peso: 2, nivelMinimo: 2, tipo: 'normal',
  clavesRecuerdo: ['laberinto.filaMeta'],
  generarReglas,
  paginaManual,
  generarInstancia(rng, reglas) {
    const mapa = rng.int(reglas.mapas.length);
    const celdas = reglas.mapas[mapa].celdas;
    let pos, meta;
    do { pos = rng.int(N * N); meta = rng.int(N * N); } while (pos === meta || ruta(celdas, pos, meta).length < 6);
    return { mapa, marcas: reglas.mapas[mapa].marcas.slice(), pos, meta, inicio: pos, resuelto: false, errorEn: 0, hundido: '', hundidoEn: 0 };
  },
  visible(estado) { return { marcas: estado.marcas.slice(), pos: estado.pos, meta: estado.meta }; },
  dibujar,
  zonas,
  accion(estado, dir, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    estado.hundido = dir; estado.hundidoEn = ctx.ahora;
    const celdas = ctx.reglas.mapas[estado.mapa].celdas;
    const x = estado.pos % N, y = Math.floor(estado.pos / N);
    const fuera = (dir === 'izquierda' && x === 0) || (dir === 'derecha' && x === N - 1) || (dir === 'arriba' && y === 0) || (dir === 'abajo' && y === N - 1);
    if (fuera || !puedeMover(celdas, estado.pos, dir)) return { estado, resultado: 'error', sonido: 'tecla' };
    estado.pos = mover(estado.pos, dir);
    if (estado.pos === estado.meta) return { estado, resultado: 'resuelto', sonido: 'tecla' };
    return { estado, resultado: 'ok', sonido: 'tecla' };
  },
  solucionar(visible, reglas) {
    const m = mapasCon(reglas, visible.marcas);
    if (m.length !== 1) throw new Error('Marcas del laberinto ambiguas');
    return ruta(reglas.mapas[m[0]].celdas, visible.pos, visible.meta).map((d) => ({ zona: d, evento: { tipo: 'abajo' } }));
  },
  recuerdos(estado) {
    const fila = String(Math.floor(estado.meta / N) + 1);
    return [{ clave: 'laberinto.filaMeta', respuesta: fila, opciones: ['1', '2', '3', '4', '5', '6'] }];
  },
};
