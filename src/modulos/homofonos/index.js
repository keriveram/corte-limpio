// Módulo Pantalla de homófonos.
import { generarReglas, botonCorrecto, PALABRAS_PANTALLA, PALABRAS_BOTON } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

export default {
  id: 'homofonos', nombre: 'homofonos', peso: 2, nivelMinimo: 2, tipo: 'normal',
  clavesRecuerdo: ['homofonos.pantalla2'],
  generarReglas,
  paginaManual,
  generarInstancia(rng, reglas, bomba) {
    const n = (bomba?.partida?.nivel || 2) >= 4 ? 4 : 3;
    const etapas = [];
    for (let i = 0; i < n; i++) {
      // Evitar repetir palabra de pantalla entre etapas.
      let pantalla;
      do { pantalla = rng.elegir(PALABRAS_PANTALLA); } while (etapas.some((e) => e.pantalla === pantalla));
      etapas.push({ pantalla, botones: rng.muestra(PALABRAS_BOTON, 6) });
    }
    return { etapas, etapa: 0, resuelto: false, errorEn: 0, hundido: -1, hundidoEn: 0 };
  },
  visible(estado) {
    const e = estado.etapas[estado.etapa];
    return { pantalla: e.pantalla, botones: e.botones.slice(), etapa: estado.etapa, total: estado.etapas.length };
  },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    estado.hundido = i; estado.hundidoEn = ctx.ahora;
    const e = estado.etapas[estado.etapa];
    if (botonCorrecto(ctx.reglas, e.pantalla, e.botones) !== i) return { estado, resultado: 'error', sonido: 'tecla' };
    estado.etapa++;
    if (estado.etapa >= estado.etapas.length) { estado.etapa = estado.etapas.length - 1; return { estado, resultado: 'resuelto', sonido: 'tecla' }; }
    return { estado, resultado: 'ok', sonido: 'tecla' };
  },
  solucionar(visible, reglas) {
    return [{ zona: 'b' + botonCorrecto(reglas, visible.pantalla, visible.botones), evento: { tipo: 'abajo' } }];
  },
  /** El arnés de pruebas repite solucionar mientras el módulo no esté resuelto. */
  multietapa: true,
  recuerdos(estado, rng) {
    if (estado.etapas.length < 2) return [];
    const w = estado.etapas[1].pantalla;
    const vista = (x) => (x === '' ? '(vacía)' : x);
    const universo = PALABRAS_PANTALLA.filter((x) => x !== w);
    return [{ clave: 'homofonos.pantalla2', respuesta: vista(w), opciones: opcionesCon(w, [w, ...universo], rng).map(vista) }];
  },
};
