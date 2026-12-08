// Módulo Válvula (needy): presión pura, no suma tiempo.
import { generarReglas, respuesta, ACTIVA_MS, PRIMERA_MS } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { Rng } from '../../core/rng.js';
import { condicionAleatoria } from '../../core/condiciones.js';

function programar(estado, desde) {
  const rng = new Rng(estado.semilla + '|ciclo:' + estado.ciclo);
  estado.siguienteEn = desde + 40000 + rng.int(30001); // 40 a 70 s de descanso
}

function activar(estado, ahora, reglas) {
  const rng = new Rng(estado.semilla + '|codigo:' + estado.ciclo);
  estado.codigo = rng.elegir(reglas.preguntas).codigo;
  estado.activaHasta = ahora + ACTIVA_MS;
}

export default {
  id: 'valvula', nombre: 'valvula', peso: 0, nivelMinimo: 3, tipo: 'needy',
  clavesRecuerdo: [],
  generarReglas,
  paginaManual,
  generarInstancia(rng) {
    return { semilla: 'val' + rng.u32().toString(36), ciclo: 0, siguienteEn: 0, activaHasta: 0, codigo: '', resuelto: false, errorEn: 0, hundido: '', hundidoEn: 0 };
  },
  alIniciar(estado, ctx) { estado.siguienteEn = ctx.ahora + PRIMERA_MS; },
  visible(estado) { return { codigo: estado.codigo, activa: estado.activaHasta > 0 }; },
  dibujar,
  zonas,
  /** Avanza el tiempo: activa, o castiga si se venció. */
  tick(estado, ctx) {
    let errores = 0, sonido = null;
    for (let vueltas = 0; vueltas < 20; vueltas++) {
      if (estado.activaHasta > 0) {
        if (ctx.ahora < estado.activaHasta) break;
        errores++;
        const fin = estado.activaHasta;
        estado.activaHasta = 0; estado.ciclo++;
        programar(estado, fin);
        continue;
      }
      if (estado.siguienteEn && ctx.ahora >= estado.siguienteEn) {
        activar(estado, estado.siguienteEn, ctx.reglas);
        sonido = 'alarmaNeedy';
        continue;
      }
      break;
    }
    return { errores, sonido };
  },
  accion(estado, idZona, evento, ctx) {
    if (evento.tipo !== 'abajo') return { estado, resultado: 'nada' };
    estado.hundido = idZona; estado.hundidoEn = ctx.ahora;
    if (!estado.activaHasta) return { estado, resultado: 'nada', sonido: 'botonArriba' };
    const bien = respuesta(ctx.reglas, estado.codigo, ctx.bordes) === idZona;
    estado.activaHasta = 0; estado.ciclo++;
    programar(estado, ctx.ahora);
    return { estado, resultado: bien ? 'ok' : 'error', sonido: bien ? 'valvula' : 'botonArriba' };
  },
  solucionar(visible, reglas, bordes) {
    if (!visible.activa) return [];
    return [{ zona: respuesta(reglas, visible.codigo, bordes), evento: { tipo: 'abajo' } }];
  },
  fesDeErratas(reglas, rng) {
    const r = structuredClone(reglas);
    const q = rng.elegir(r.preguntas);
    const usadas = new Set(r.preguntas.map((x) => JSON.stringify(x.cond)));
    let cond;
    do { cond = condicionAleatoria(rng); } while (usadas.has(JSON.stringify(cond)));
    q.cond = cond;
    return { reglas: r, nota: { clave: 'erratas.valvula', p: { codigo: q.codigo }, conds: { pregunta: cond } } };
  },
  recuerdos() { return []; },
};
