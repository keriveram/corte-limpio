// Motor de la partida: acciones, errores, capas, needies, fin. Estado serializable (JSON).
import { modulo } from '../modulos/registro.js';
import { construirReglas } from './reglas.js';
import { crearReloj, restante, acelerar, textoReloj } from './temporizador.js';
import { Rng } from './rng.js';

export function reglasDe(p) {
  return construirReglas(p.exp, p.nivel, p.edicion);
}

export function restanteMs(p, ahora) {
  if (p.fin) return p.fin.restanteMs;
  if (!p.reloj) return p.tiempoTotalMs;
  return restante(p.reloj, ahora);
}

export function iniciarLectura(p, ahora) {
  p.fase = 'lectura';
  p.lectura = { finReal: ahora + p.lecturaMs };
}

export function iniciarDesarme(p, ahora) {
  if (p.fase === 'desarme' || p.fin) return;
  p.fase = 'desarme';
  p.reloj = crearReloj(p.tiempoTotalMs, ahora);
  p.inicioDesarme = ahora;
  for (const m of p.modulos) {
    const def = modulo(m.id);
    if (def.alIniciar) def.alIniciar(m.estado, ctxModulo(p, m, ahora));
  }
  p.log.push({ t: 0, tipo: 'inicio' });
}

/** Contexto que recibe un módulo en sus acciones. */
export function ctxModulo(p, m, ahora) {
  const ms = restanteMs(p, ahora);
  return {
    bordes: p.bordes,
    reglas: reglasDe(p).porModulo[m.id],
    reloj: { restanteMs: ms, texto: textoReloj(ms) },
    ahora,
    errores: p.errores,
    partida: p,
    recuerdos: () => recolectarRecuerdos(p),
  };
}

/**
 * Hechos de la partida para el núcleo: los de cada módulo resuelto (si su tipo aparece una sola vez,
 * para que la pregunta no sea ambigua) más algunos globales.
 */
export function recolectarRecuerdos(p) {
  const rng = rngPartida(p, 'recuerdos');
  const conteo = {};
  for (const m of p.modulos) if (m.capa > 0) conteo[m.id] = (conteo[m.id] || 0) + 1;
  const lista = [];
  for (const m of p.modulos) {
    const def = modulo(m.id);
    if (m.capa === 0 || def.tipo !== 'normal' || conteo[m.id] !== 1 || !m.estado.resuelto) continue;
    for (const r of def.recuerdos(m.estado, rng.hijo(m.uid), reglasDe(p).porModulo[m.id])) lista.push(r);
  }
  if (p.memoria.erroresAlAbrir2 != null) {
    lista.push({ clave: 'global.erroresCapa2', respuesta: String(p.memoria.erroresAlAbrir2), opciones: ['0', '1', '2', '3'] });
  }
  const primero = p.ordenResueltos.map((u) => p.modulos.find((m) => m.uid === u)).find((m) => m && modulo(m.id).tipo === 'normal');
  if (primero) {
    const nombres = [];
    for (const m of p.modulos) { const n = modulo(m.id).nombre; if (modulo(m.id).tipo === 'normal' && !nombres.includes(n)) nombres.push(n); }
    const correcto = modulo(primero.id).nombre;
    const otros = rng.hijo('primero').barajar(nombres.filter((n) => n !== correcto)).slice(0, 3);
    lista.push({ clave: 'global.primero', respuesta: correcto, opciones: rng.hijo('primero2').barajar([correcto, ...otros]), traducir: 'modulosCorto.' });
  }
  return lista;
}

export function modulosVisibles(p) {
  return p.modulos.filter((m) => m.capa === 0 || m.capa === p.capaActual);
}

export function normalesDeCapa(p, capa) {
  return p.modulos.filter((m) => m.capa === capa && modulo(m.id).tipo !== 'needy');
}

export function capaResuelta(p, capa) {
  return normalesDeCapa(p, capa).every((m) => m.estado.resuelto);
}

function explotar(p, ahora, causa) {
  if (p.fin) return;
  p.fin = { tipo: 'explosion', causa, restanteMs: Math.max(0, restanteMs(p, ahora)), errores: p.errores, enReal: ahora };
  if (causa === 'tiempo') p.fin.restanteMs = 0;
  p.fase = 'fin';
}

function desactivar(p, ahora) {
  if (p.fin) return;
  p.fin = { tipo: 'exito', restanteMs: restanteMs(p, ahora), errores: p.errores, enReal: ahora };
  p.fase = 'fin';
}

/** Registra un error; puede acelerar el reloj o hacer explotar la bomba. */
export function registrarError(p, ahora, uid, motivo = 'accion') {
  if (p.fin) return;
  p.errores++;
  p.log.push({ t: ahora - (p.inicioDesarme || ahora), tipo: 'error', uid, motivo });
  if (p.errores >= p.maxErrores) { explotar(p, ahora, 'errores'); return; }
  if (p.aceleracionPermil && p.aceleracionPermil !== 1000 && p.reloj) p.reloj = acelerar(p.reloj, ahora, p.aceleracionPermil);
}

/** ¿Está todo resuelto? (módulos normales de todas las capas, tapas y núcleo). */
export function todoResuelto(p) {
  const normales = p.modulos.filter((m) => modulo(m.id).tipo !== 'needy');
  return normales.every((m) => m.estado.resuelto) && p.tapas.every((t) => t.estado.resuelto);
}

function avanzarCapas(p, ahora) {
  // Mientras la capa actual esté resuelta y su tapa (si hay) retirada, se pasa a la siguiente.
  for (;;) {
    if (!capaResuelta(p, p.capaActual)) return;
    const tapa = p.tapas.find((t) => t.capa === p.capaActual);
    const ultima = p.capaActual >= p.capas + (p.conNucleo ? 1 : 0);
    if (ultima) return;
    if (tapa && !tapa.estado.resuelto) return;
    p.memoria['erroresAlAbrir' + (p.capaActual + 1)] = p.errores;
    p.capaActual++;
    p.log.push({ t: ahora - (p.inicioDesarme || ahora), tipo: 'capa', capa: p.capaActual });
    p.cambioCapaEn = ahora;
    for (const m of p.modulos.filter((x) => x.capa === p.capaActual)) {
      const def = modulo(m.id);
      if (def.alAparecer) def.alAparecer(m.estado, ctxModulo(p, m, ahora));
    }
  }
}

/**
 * Aplica una acción del Desarmador sobre un módulo o tapa.
 * @returns {{resultado: string, sonido?: string}}
 */
export function aplicarAccion(p, uid, zona, evento, ahora) {
  if (p.fin) return { resultado: 'nada' };
  tick(p, ahora);
  if (p.fin) return { resultado: 'nada' };
  if (p.fase !== 'desarme') return { resultado: 'bloqueado' };
  const m = p.modulos.find((x) => x.uid === uid) || p.tapas.find((x) => x.uid === uid);
  if (!m) return { resultado: 'nada' };
  const def = modulo(m.id);
  if (def.tipo === 'tapa' && !capaResuelta(p, m.capa)) return { resultado: 'bloqueado' };
  const r = def.accion(m.estado, zona, evento, ctxModulo(p, m, ahora));
  if (r.estado) m.estado = r.estado;
  if (r.resultado === 'error') {
    m.estado.errorEn = ahora;
    registrarError(p, ahora, uid);
  } else if (r.resultado === 'resuelto') {
    m.estado.resuelto = true;
    p.ordenResueltos.push(uid);
    p.log.push({ t: ahora - p.inicioDesarme, tipo: 'resuelto', uid, id: m.id });
    avanzarCapas(p, ahora);
    if (todoResuelto(p)) desactivar(p, ahora);
  }
  return { resultado: r.resultado, sonido: r.sonido };
}

/**
 * Avance del tiempo: explosión por tiempo y módulos "needy".
 * @returns {string[]} sonidos/eventos producidos
 */
export function tick(p, ahora) {
  const eventos = [];
  if (p.fin || p.fase !== 'desarme') return eventos;
  // Needies (pueden producir errores). Se procesan antes del tiempo.
  for (const m of p.modulos) {
    const def = modulo(m.id);
    if (def.tipo !== 'needy' || !def.tick) continue;
    const r = def.tick(m.estado, ctxModulo(p, m, ahora));
    if (r && r.errores) {
      for (let i = 0; i < r.errores && !p.fin; i++) { m.estado.errorEn = ahora; registrarError(p, ahora, m.uid, 'needy'); }
      eventos.push('error');
    }
    if (r && r.sonido) eventos.push(r.sonido);
  }
  if (!p.fin && restanteMs(p, ahora) <= 0) explotar(p, ahora, 'tiempo');
  if (p.fin) eventos.push(p.fin.tipo);
  return eventos;
}

/** Al cargar una partida guardada: los módulos pueden limpiar estados transitorios. */
export function alCargar(p, ahora) {
  for (const m of p.modulos) {
    const def = modulo(m.id);
    if (def.alCargar) def.alCargar(m.estado);
  }
  if (p.fase === 'lectura' && p.lectura && ahora >= p.lectura.finReal) {
    // La lectura terminó mientras no estaba la página: el reloj arrancó en ese instante.
    iniciarDesarme(p, p.lectura.finReal);
  }
  tick(p, ahora);
}

/** Calificación seca según el tiempo restante relativo. */
export function calificacion(p) {
  if (!p.fin || p.fin.tipo !== 'exito') return null;
  const frac = (p.fin.restanteMs * 100) / p.tiempoTotalMs;
  if (frac >= 40 && p.errores === 0) return 'limpio';
  if (frac >= 15) return 'conSudor';
  return 'porUnPelo';
}

/** Rng determinista para elegir las preguntas del núcleo. */
export function rngPartida(p, etiqueta) {
  return new Rng('CL|partida|' + p.semillaBomba + '|' + etiqueta);
}
