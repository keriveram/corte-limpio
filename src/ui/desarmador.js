// Pantalla del Desarmador: la bomba en el lienzo, lectura bloqueada, desarme, explosión o éxito.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { Lienzo } from '../render/lienzo.js';
import { Escena, CARAS } from '../render/escena.js';
import { aplicarAccion, tick, iniciarDesarme, restanteMs } from '../core/partida.js';
import { textoReloj } from '../core/temporizador.js';
import { guardarPartida } from '../core/persistencia.js';
import { codigoVerificacion } from '../core/verificacion.js';
import { sonar } from '../audio/sonidos.js';
import { desbloquear } from '../audio/sintetizador.js';
import { iniciarAmbiente, detenerAmbiente } from '../audio/ambientes.js';
import { aplicarPaleta } from '../render/paleta.js';
import { pedirWakeLock, soltarWakeLock, botonPantallaCompleta } from './dispositivo.js';
import { ajustes } from './ajustes.js';
import { modulo } from '../modulos/registro.js';

const SONIDO_PELIGRO = { apagon: 'apagon', tunel: 'tunel', estatica: 'estatica', interferencia: 'estatica', vibracion: 'vibracion', alarma: 'alarmaBoveda', escarcha: 'escarcha', papeleo: 'hoja', oscuridad: 'rele' };

/** @param {HTMLElement} raiz @param {any} app */
export function montarDesarmador(raiz, app) {
  const partida = app.partida;
  const exp = app.datos.expedientes.find((x) => x.numero === partida.exp);
  aplicarPaleta(exp?.paleta);
  const codigo = codigoVerificacion(partida.exp, partida.nivel, partida.edicion);

  const zonaLienzo = el('div', { class: 'juego__lienzo' });
  const aviso = el('div', { class: 'juego__aviso' });
  const btnIzq = el('button', { class: 'control', 'data-accion': 'girar-izq', 'aria-label': t('juego.girarIzq') }, '<');
  const btnArriba = el('button', { class: 'control control--ancho', 'data-accion': 'arriba' }, t('juego.arriba'));
  const btnDer = el('button', { class: 'control', 'data-accion': 'girar-der', 'aria-label': t('juego.girarDer') }, '>');
  const btnVolver = el('button', { class: 'control control--ancho', 'data-accion': 'volver', hidden: true }, t('juego.volver'));
  const controles = el('nav', { class: 'juego__controles' }, [btnIzq, btnArriba, btnVolver, btnDer, botonPantallaCompleta()]);
  const destello = el('div', { class: 'destello', hidden: true });
  const raizJuego = el('main', { class: 'juego' + (ajustes.efectos ? ' con-efectos' : '') }, [zonaLienzo, aviso, controles, destello]);
  raiz.append(raizJuego);

  const lienzo = new Lienzo(zonaLienzo);
  const escena = new Escena(lienzo, { daltonico: ajustes.daltonico, expediente: exp, efectos: ajustes.efectos, peligros: ajustes.peligros });
  window.__escena = escena; // pruebas de humo
  let vivo = true;
  let ultimoSeg = -1;
  let confirmarListo = false;
  let finMostrado = false;
  let pitando = false;
  let zumbido = 0;

  const guardar = () => guardarPartida(partida);

  // ---- Aviso de lectura
  const pintarAviso = (ahora) => {
    if (partida.fase === 'lectura') {
      const ms = Math.max(0, partida.lectura.finReal - ahora);
      aviso.hidden = false;
      if (!aviso.firstChild) {
        aviso.append(
          el('p', { class: 'aviso__texto' }, t('juego.describe')),
          el('span', { class: 'aviso__cuenta' }),
          el('button', { class: 'placa placa--chica', 'data-accion': 'listos', onclick: () => {
            if (!confirmarListo) { confirmarListo = true; aviso.querySelector('[data-accion=listos]').textContent = t('juego.seguro'); return; }
            iniciarDesarme(partida, Date.now()); guardar(); aviso.replaceChildren(); aviso.hidden = true;
          } }, t('juego.listos')),
        );
      }
      aviso.querySelector('.aviso__cuenta').textContent = t('juego.lecturaQueda', { t: textoReloj(ms) });
      if (ms <= 0) { iniciarDesarme(partida, partida.lectura.finReal); guardar(); aviso.replaceChildren(); aviso.hidden = true; }
    } else if (!aviso.hidden && !aviso.dataset.fijo) { aviso.replaceChildren(); aviso.hidden = true; }
  };

  const actualizarControles = () => {
    const enZoom = !!escena.zoom || escena.vista === 'arriba';
    btnIzq.hidden = enZoom; btnDer.hidden = enZoom; btnArriba.hidden = enZoom; btnVolver.hidden = !enZoom;
  };
  const girar = (d) => {
    const i = CARAS.indexOf(escena.vista);
    escena.vista = CARAS[(i + d + CARAS.length) % CARAS.length];
    escena.zoom = null; actualizarControles();
  };
  btnIzq.addEventListener('click', () => girar(-1));
  btnDer.addEventListener('click', () => girar(1));
  btnArriba.addEventListener('click', () => { escena.vista = 'arriba'; escena.zoom = null; actualizarControles(); });
  btnVolver.addEventListener('click', () => { if (escena.vista === 'arriba') escena.vista = 'frente'; escena.zoom = null; actualizarControles(); });

  const efectoResultado = (r, ahora) => {
    if (r.sonido) sonar(r.sonido);
    if (r.resultado === 'error') { sonar('error'); escena.temblor = ahora + 320; if (navigator.vibrate) navigator.vibrate(120); }
    else if (r.resultado === 'resuelto') sonar('resuelto');
    else if (r.resultado === 'bloqueado') {
      sonar('botonArriba');
      if (partida.fase === 'lectura') aviso.classList.add('aviso--sacudir');
      setTimeout(() => aviso.classList.remove('aviso--sacudir'), 300);
    }
  };

  // ---- Entrada
  const toques = new Map();
  const capaAntes = { v: partida.capaActual };
  lienzo.canvas.addEventListener('pointerdown', (ev) => {
    desbloquear();
    ev.preventDefault();
    lienzo.canvas.setPointerCapture?.(ev.pointerId);
    const { x, y } = lienzo.aInterno(ev);
    escena.foco = { x, y };
    const ahora = Date.now();
    // Peligros persistentes: una hoja encima se quita con un toque; la escarcha se frota.
    const pz = partida.fin ? null : escena.toquePeligro(partida, x, y);
    if (pz) {
      if (pz === 'hoja') sonar('hoja'); else { escena.frotar(partida, x, y); sonar('escarcha'); }
      toques.set(ev.pointerId, { x0: x, y0: y, hit: null, t0: ahora, peligro: true, frotando: pz === 'escarcha' });
      return;
    }
    const hit = escena.impacto(partida, x, y);
    const info = { x0: x, y0: y, hit, t0: ahora };
    if (hit && hit.tipo === 'zona' && !partida.fin) {
      const r = aplicarAccion(partida, hit.uid, hit.zona, { tipo: 'abajo' }, ahora);
      efectoResultado(r, ahora);
      if (r.resultado !== 'bloqueado') guardar();
    }
    toques.set(ev.pointerId, info);
  });
  lienzo.canvas.addEventListener('pointermove', (ev) => {
    const info = toques.get(ev.pointerId);
    if (!info) return;
    const { x, y } = lienzo.aInterno(ev);
    escena.foco = { x, y };
    if (info.frotando && escena.frotar(partida, x, y) && Date.now() - (info.ultSonido || 0) > 160) { info.ultSonido = Date.now(); sonar('escarcha'); }
  });
  const soltar = (ev, tipo) => {
    const info = toques.get(ev.pointerId);
    if (!info) return;
    toques.delete(ev.pointerId);
    if (info.peligro) return;
    const { x, y } = lienzo.aInterno(ev);
    const ahora = Date.now();
    const hit = info.hit;
    if (hit && hit.tipo === 'zona') {
      if (!partida.fin) {
        const r = aplicarAccion(partida, hit.uid, hit.zona, { tipo }, ahora);
        if (r.resultado !== 'bloqueado' && r.resultado !== 'nada') efectoResultado(r, ahora);
        guardar();
      }
      return;
    }
    const dx = x - info.x0;
    if (!escena.zoom && escena.vista !== 'arriba' && Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(y - info.y0)) { girar(dx < 0 ? 1 : -1); return; }
    if (hit && hit.tipo === 'slot') { escena.zoom = hit.uid; actualizarControles(); return; }
    if (hit && hit.tipo === 'fuera') { if (escena.vista === 'arriba') escena.vista = 'frente'; escena.zoom = null; actualizarControles(); }
  };
  lienzo.canvas.addEventListener('pointerup', (ev) => soltar(ev, 'arriba'));
  lienzo.canvas.addEventListener('pointercancel', (ev) => soltar(ev, 'cancelar'));
  lienzo.canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  // ---- Bucle
  const bucle = () => {
    if (!vivo) return;
    const ahora = Date.now();
    pintarAviso(ahora);
    const eventos = tick(partida, ahora);
    for (const ev of eventos) {
      if (ev === 'error') { sonar('error'); escena.temblor = ahora + 320; }
      else if (ev !== 'explosion' && ev !== 'exito') sonar(ev);
    }
    if (eventos.length) guardar();
    if (partida.capaActual !== capaAntes.v) {
      capaAntes.v = partida.capaActual; sonar('tapa'); escena.tapaEn = ahora;
      escena.vista = 'frente'; escena.zoom = null; actualizarControles();
    }
    // Si el módulo ampliado dejó de estar visible (cambio de capa), volver.
    if (escena.zoom && !partida.modulos.some((m) => m.uid === escena.zoom && (m.capa === 0 || m.capa === partida.capaActual))) { escena.zoom = null; actualizarControles(); }
    // Tic-tac
    if (partida.fase === 'desarme' && !partida.fin) {
      const ms = restanteMs(partida, ahora);
      const seg = Math.ceil(ms / 1000);
      if (seg !== ultimoSeg) { ultimoSeg = seg; sonar(ms < 30000 ? 'ticDoble' : 'tic'); }
      raizJuego.classList.toggle('urgente', ms < 30000);
    }
    // Zumbido del condensador mientras se sostiene la palanca.
    if (!partida.fin && partida.modulos.some((m) => m.id === 'condensador' && m.estado.sostenida) && ahora - zumbido > 190) { zumbido = ahora; sonar('condensador'); }
    // Pitidos del módulo ampliado (telégrafo): suena al encenderse cada tramo.
    const mz = escena.zoom && partida.modulos.find((m) => m.uid === escena.zoom);
    const defz = mz && modulo(mz.id);
    if (defz && defz.pitido && !partida.fin) {
      const ms = defz.pitido(mz.estado, ahora);
      if (ms > 0 && !pitando) sonar('morse', ms);
      pitando = ms > 0;
    } else pitando = false;
    escena.dibujar(partida, ahora, codigo);
    if (escena.nuevoPeligro) { sonar(SONIDO_PELIGRO[escena.nuevoPeligro] || 'rele'); escena.nuevoPeligro = null; }
    if (partida.fin && !finMostrado) { finMostrado = true; terminar(); return; }
    requestAnimationFrame(bucle);
  };

  const terminar = () => {
    guardar();
    detenerAmbiente();
    soltarWakeLock();
    if (partida.fin.tipo === 'explosion') {
      sonar('explosion');
      destello.hidden = false; destello.className = 'destello destello--blanco';
      setTimeout(() => { destello.className = 'destello destello--negro'; }, 140);
      setTimeout(() => app.ir('informe'), 3200);
    } else {
      sonar('desactivada');
      escena.dibujar(partida, Date.now(), codigo);
      setTimeout(() => app.ir('informe'), 1800);
    }
  };

  actualizarControles();
  pedirWakeLock();
  iniciarAmbiente(exp?.ambiente);
  requestAnimationFrame(bucle);

  const visibilidad = () => { if (document.visibilityState === 'visible') pedirWakeLock(); };
  document.addEventListener('visibilitychange', visibilidad);

  return () => {
    vivo = false;
    document.removeEventListener('visibilitychange', visibilidad);
    lienzo.destruir();
    detenerAmbiente();
    soltarWakeLock();
  };
}

export { modulo };
