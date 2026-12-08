// Módulo Teclado de glifos.
import { generarReglas, columnasCon, ordenCorrecto } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';

export const POSICIONES = ['arribaIzq', 'arribaDer', 'abajoIzq', 'abajoDer'];

export default {
  id: 'glifos', nombre: 'glifos', peso: 2, nivelMinimo: 1, tipo: 'normal',
  generarReglas,
  paginaManual,
  generarInstancia(rng, reglas) {
    for (let intento = 0; intento < 500; intento++) {
      const col = rng.elegir(reglas.columnas);
      const glifos = rng.muestra(col, 4);
      if (columnasCon(reglas, glifos).length === 1) {
        return { glifos, presionadas: [false, false, false, false], primera: -1, resuelto: false, errorEn: 0 };
      }
    }
    throw new Error('No se pudo generar un teclado de glifos único');
  },
  visible(estado) { return { glifos: estado.glifos.slice(), presionadas: estado.presionadas.slice() }; },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    if (estado.presionadas[i]) return { estado, resultado: 'nada' };
    const orden = ordenCorrecto(ctx.reglas, estado.glifos, ctx.bordes);
    const siguiente = orden.find((k) => !estado.presionadas[k]);
    if (i !== siguiente) return { estado, resultado: 'error', sonido: 'tecla' };
    estado.presionadas[i] = true;
    if (estado.primera < 0) estado.primera = i;
    if (estado.presionadas.every(Boolean)) return { estado, resultado: 'resuelto', sonido: 'tecla' };
    return { estado, resultado: 'ok', sonido: 'tecla' };
  },
  solucionar(visible, reglas, bordes) {
    return ordenCorrecto(reglas, visible.glifos, bordes).filter((k) => !visible.presionadas[k]).map((k) => ({ zona: 'k' + k, evento: { tipo: 'abajo' } }));
  },
  recuerdos(estado) {
    if (estado.primera < 0) return [];
    return [{ clave: 'glifos.primera', pregunta: 'glifos.primera', respuesta: POSICIONES[estado.primera], opciones: POSICIONES.slice(), traducir: 'comun.posicion.' }];
  },
};
