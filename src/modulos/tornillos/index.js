// Tapa con tornillos: transición entre capas.
import { generarReglas, ordenTornillos, CABEZAS } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';

export default {
  id: 'tornillos', nombre: 'tornillos', peso: 0, nivelMinimo: 2, tipo: 'tapa',
  clavesRecuerdo: [],
  multietapa: true,
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    const n = rng.rango(4, 6);
    const posiciones = rng.muestra([0, 1, 2, 3, 4, 5, 6, 7], n);
    // Al menos dos cabezas distintas y al menos un empate (para que el desempate importe).
    let tornillos;
    do {
      tornillos = posiciones.map((pos) => ({ pos, cabeza: rng.elegir(CABEZAS), fuera: false, sacadoEn: 0 }));
    } while (new Set(tornillos.map((x) => x.cabeza)).size < 2 || new Set(tornillos.map((x) => x.cabeza)).size === tornillos.length);
    return { tornillos, resuelto: false, errorEn: 0 };
  },
  visible(estado) { return { tornillos: estado.tornillos.map((x) => ({ pos: x.pos, cabeza: x.cabeza, fuera: x.fuera })) }; },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    if (estado.tornillos[i].fuera) return { estado, resultado: 'nada' };
    const orden = ordenTornillos(ctx.reglas, estado.tornillos, ctx.bordes);
    const siguiente = orden.find((k) => !estado.tornillos[k].fuera);
    if (i !== siguiente) return { estado, resultado: 'error', sonido: 'destornillador' };
    estado.tornillos[i].fuera = true; estado.tornillos[i].sacadoEn = ctx.ahora;
    if (estado.tornillos.every((x) => x.fuera)) return { estado, resultado: 'resuelto', sonido: 'destornillador' };
    return { estado, resultado: 'ok', sonido: 'destornillador' };
  },
  solucionar(visible, reglas, bordes) {
    return ordenTornillos(reglas, visible.tornillos, bordes).filter((k) => !visible.tornillos[k].fuera).map((k) => ({ zona: 's' + k, evento: { tipo: 'abajo' } }));
  },
  recuerdos() { return []; },
};
