// Módulo Pulsador.
import { generarReglas, decision, digitoSoltar, COLORES_BOTON, PALABRAS_BOTON, COLORES_TIRA, UMBRAL_MANTENER_MS } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

export default {
  id: 'pulsador', nombre: 'pulsador', peso: 1, nivelMinimo: 1, tipo: 'normal',
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    return {
      color: rng.elegir(COLORES_BOTON), palabra: rng.elegir(PALABRAS_BOTON), colorTira: rng.elegir(COLORES_TIRA),
      presionadoDesde: 0, resuelto: false, errorEn: 0,
    };
  },
  visible(estado, mantenido = false) {
    return { color: estado.color, palabra: estado.palabra, colorTira: mantenido ? estado.colorTira : null };
  },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (estado.resuelto) return { estado, resultado: 'nada' };
    if (evento.tipo === 'abajo') {
      estado.presionadoDesde = ctx.ahora;
      return { estado, resultado: 'nada', sonido: 'botonAbajo' };
    }
    if (evento.tipo === 'arriba' || evento.tipo === 'cancelar') {
      if (!estado.presionadoDesde) return { estado, resultado: 'nada' };
      const dur = ctx.ahora - estado.presionadoDesde;
      estado.presionadoDesde = 0;
      const dec = decision(ctx.reglas, estado, ctx.bordes);
      if (dur < UMBRAL_MANTENER_MS) {
        return { estado, resultado: dec === 'tocar' ? 'resuelto' : 'error', sonido: 'botonArriba' };
      }
      if (dec === 'tocar') return { estado, resultado: 'error', sonido: 'botonArriba' };
      const d = String(digitoSoltar(ctx.reglas, estado.colorTira, ctx.bordes));
      estado.ultimoReloj = ctx.reloj.texto;
      return { estado, resultado: ctx.reloj.texto.includes(d) ? 'resuelto' : 'error', sonido: 'botonArriba' };
    }
    return { estado, resultado: 'nada' };
  },
  /** Al recargar, un botón que estaba presionado se suelta sin consecuencias. */
  alCargar(estado) { estado.presionadoDesde = 0; },
  solucionar(visible, reglas, bordes) {
    const dec = decision(reglas, visible, bordes);
    if (dec === 'tocar') return [{ zona: 'boton', evento: { tipo: 'abajo' } }, { zona: 'boton', evento: { tipo: 'arriba' }, esperaMs: 100 }];
    const d = digitoSoltar(reglas, visible.colorTiraReal, bordes);
    return [{ zona: 'boton', evento: { tipo: 'abajo' } }, { zona: 'boton', evento: { tipo: 'arriba' }, esperaMs: 1000, relojConDigito: d }];
  },
  fesDeErratas(reglas, rng) {
    const r = structuredClone(reglas);
    const [a, b] = rng.muestra(COLORES_TIRA, 2);
    [r.tira[a], r.tira[b]] = [r.tira[b], r.tira[a]];
    return { reglas: r, nota: { clave: 'erratas.pulsador', p: { a: 'comun.color.' + a, da: r.tira[a], b: 'comun.color.' + b, db: r.tira[b] }, traducirP: ['a', 'b'] } };
  },
  recuerdos(estado, rng) {
    return [
      { clave: 'pulsador.palabra', pregunta: 'pulsador.palabra', respuesta: estado.palabra, opciones: opcionesCon(estado.palabra, PALABRAS_BOTON, rng) },
      { clave: 'pulsador.color', pregunta: 'pulsador.color', respuesta: estado.color, opciones: opcionesCon(estado.color, COLORES_BOTON, rng), traducir: 'comun.color.' },
    ];
  },
};
