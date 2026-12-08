// Módulo Registro de etapas (memoria).
import { generarReglas, etapasDeIntento, posicionCorrecta, N_ETAPAS } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';

export default {
  id: 'registro_etapas', nombre: 'registro', peso: 2, nivelMinimo: 2, tipo: 'normal',
  clavesRecuerdo: ['registro.etiqueta3'],
  multietapa: true,
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    const semilla = 'reg' + rng.u32().toString(36);
    return { semilla, intento: 0, etapas: etapasDeIntento(semilla, 0), etapa: 0, historial: [], resuelto: false, errorEn: 0, hundido: -1, hundidoEn: 0, final: null };
  },
  visible(estado) {
    const e = estado.etapas[estado.etapa];
    return { pantalla: e.pantalla, etiquetas: e.etiquetas.slice(), etapa: estado.etapa, historial: estado.historial.map((h) => ({ ...h })) };
  },
  dibujar,
  zonas,
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo' || estado.resuelto) return { estado, resultado: 'nada' };
    const i = Number(idZona.slice(1));
    estado.hundido = i; estado.hundidoEn = ctx.ahora;
    const e = estado.etapas[estado.etapa];
    const bien = posicionCorrecta(ctx.reglas, estado.etapa, e, estado.historial);
    if (i !== bien) {
      // Un error devuelve a la etapa 1, con números nuevos.
      estado.intento++;
      estado.etapas = etapasDeIntento(estado.semilla, estado.intento);
      estado.etapa = 0; estado.historial = [];
      return { estado, resultado: 'error', sonido: 'tecla' };
    }
    estado.historial.push({ pos: i, etiqueta: e.etiquetas[i] });
    estado.etapa++;
    if (estado.etapa >= N_ETAPAS) {
      estado.etapa = N_ETAPAS - 1; estado.final = estado.historial.map((h) => ({ ...h }));
      return { estado, resultado: 'resuelto', sonido: 'tecla' };
    }
    return { estado, resultado: 'ok', sonido: 'tecla' };
  },
  solucionar(visible, reglas) {
    const pos = posicionCorrecta(reglas, visible.etapa, { pantalla: visible.pantalla, etiquetas: visible.etiquetas }, visible.historial);
    return [{ zona: 'p' + pos, evento: { tipo: 'abajo' } }];
  },
  recuerdos(estado) {
    if (!estado.final) return [];
    const et = String(estado.final[2].etiqueta);
    return [{ clave: 'registro.etiqueta3', respuesta: et, opciones: ['1', '2', '3', '4'] }];
  },
};
