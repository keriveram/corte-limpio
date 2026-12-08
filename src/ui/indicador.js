// Pantalla del Indicador: el manual, la cuenta de la lectura y un cronómetro de referencia aproximado.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { generarManual } from '../manual/manual.js';
import { textoReloj } from '../core/temporizador.js';
import { leer, escribir } from '../core/persistencia.js';
import { sonar } from '../audio/sonidos.js';
import { desbloquear } from '../audio/sintetizador.js';
import { pedirWakeLock, soltarWakeLock } from './dispositivo.js';

/** @param {HTMLElement} raiz @param {any} app */
export function montarIndicador(raiz, app) {
  const e = app.estado;
  const expData = app.datos.expedientes.find((x) => x.numero === e.exp);
  const man = generarManual(e.exp, e.nivel, e.edicion || '', expData);
  let st = leer('indicador', null);
  if (!st || st.exp !== e.exp || st.nivel !== e.nivel || st.edicion !== (e.edicion || '')) {
    st = { exp: e.exp, nivel: e.nivel, edicion: e.edicion || '', lecturaFin: Date.now() + 120000, ref: { ajuste: 0, pausaEn: null, oculto: false } };
  }
  const guardar = () => escribir('indicador', st);
  guardar();

  // ---- Barra superior
  const reloj = el('span', { class: 'ref__reloj', 'aria-live': 'off' });
  const etiqueta = el('span', { class: 'ref__etiqueta' });
  const btnPausa = el('button', { class: 'mini', 'data-accion': 'ref-pausa' }, t('ind.pausar'));
  const btnMenos = el('button', { class: 'mini', 'data-accion': 'ref-menos' }, '-10');
  const btnMas = el('button', { class: 'mini', 'data-accion': 'ref-mas' }, '+10');
  const btnOcultar = el('button', { class: 'mini', 'data-accion': 'ref-ocultar' }, t('ind.ocultar'));
  const controlesRef = el('span', { class: 'ref__controles' }, [btnMenos, btnMas, btnPausa, btnOcultar]);
  const btnNotas = el('button', { class: 'mini mini--claro', 'data-accion': 'notas' }, t('ind.notas'));
  const btnMenu = el('button', { class: 'mini mini--claro', 'data-accion': 'menu-ind' }, t('ind.menu'));
  const barra = el('header', { class: 'barra-indicador' }, [
    el('div', { class: 'ref' }, [etiqueta, reloj, controlesRef]),
    el('div', { class: 'barra-indicador__der' }, [btnNotas, btnMenu]),
  ]);

  const pestanas = el('nav', { class: 'pestanas', 'aria-label': t('manual.indice') }, man.secciones.map((s) =>
    el('a', { href: '#' + s.id, class: 'pestana', 'data-ir': s.id }, s.titulo)));
  const articulo = el('article', { class: 'manual manual--' + (expData?.manual?.ornamento || 'liso') + ' manual--tono-' + (expData?.manual?.tono || 'seco'), html: man.html });

  // ---- Bloc de notas
  const area = el('textarea', { class: 'bloc__area', id: 'bloc', rows: '8', placeholder: t('ind.notasPista') });
  area.value = leer('notas', '');
  area.addEventListener('input', () => escribir('notas', area.value));
  const bloc = el('aside', { class: 'bloc', hidden: true }, [
    el('label', { for: 'bloc', class: 'bloc__titulo' }, t('ind.notas')),
    area,
    el('div', { class: 'barra' }, [
      el('button', { class: 'mini', 'data-accion': 'borrar-notas', onclick: () => { if (confirm(t('ind.borrarNotasSeguro'))) { area.value = ''; escribir('notas', ''); } } }, t('ind.borrarNotas')),
      el('button', { class: 'mini', onclick: () => { bloc.hidden = true; } }, t('ind.cerrar')),
    ]),
  ]);
  btnNotas.addEventListener('click', () => { bloc.hidden = !bloc.hidden; if (!bloc.hidden) area.focus(); });

  // ---- Menú
  const menu = el('div', { class: 'menu-ind', hidden: true }, [
    el('button', { class: 'placa placa--chica', 'data-accion': 'nueva-lectura', onclick: () => { st.lecturaFin = Date.now() + 120000; st.ref = { ajuste: 0, pausaEn: null, oculto: false }; guardar(); menu.hidden = true; sonar('hoja'); } }, t('ind.nuevaBomba')),
    el('button', { class: 'placa placa--chica', onclick: () => window.print() }, t('ind.imprimir')),
    el('button', { class: 'placa placa--chica', onclick: () => app.ir('ajustes', { volver: () => app.ir('indicador') }) }, t('app.ajustes')),
    el('button', { class: 'placa placa--chica', 'data-accion': 'salir', onclick: () => { escribir('indicador', null); app.ir('portada'); } }, t('app.menu')),
  ]);
  btnMenu.addEventListener('click', () => { menu.hidden = !menu.hidden; });

  raiz.append(el('main', { class: 'indicador' }, [barra, menu, pestanas, articulo, bloc]));

  // ---- Navegación interna con sonido de hoja
  const irA = (id) => {
    const destino = document.getElementById(id);
    if (destino) { destino.scrollIntoView({ behavior: 'auto', block: 'start' }); sonar('hoja'); }
  };
  raiz.addEventListener('click', (ev) => {
    desbloquear();
    const a = ev.target.closest('[data-ir]');
    if (a) { ev.preventDefault(); irA(a.dataset.ir); }
  });

  // ---- Cronómetro de referencia
  const ref = st.ref;
  btnPausa.addEventListener('click', () => {
    if (ref.pausaEn) { ref.ajuste -= Date.now() - ref.pausaEn; ref.pausaEn = null; }
    else ref.pausaEn = Date.now();
    guardar();
  });
  btnMenos.addEventListener('click', () => { ref.ajuste -= 10000; guardar(); });
  btnMas.addEventListener('click', () => { ref.ajuste += 10000; guardar(); });
  btnOcultar.addEventListener('click', () => { ref.oculto = !ref.oculto; guardar(); });

  let vivo = true;
  let ultimoTexto = '';
  const bucle = () => {
    if (!vivo) return;
    const ahora = Date.now();
    let txt, et;
    if (ahora < st.lecturaFin) {
      et = t('ind.lectura');
      txt = textoReloj(st.lecturaFin - ahora);
      controlesRef.hidden = true;
      barra.classList.add('barra-indicador--lectura');
    } else {
      barra.classList.remove('barra-indicador--lectura');
      controlesRef.hidden = false;
      const base = (ref.pausaEn || ahora) - st.lecturaFin + ref.ajuste;
      et = t('ind.referencia');
      txt = ref.oculto ? '--:--' : textoReloj(Math.max(0, base));
      btnPausa.textContent = ref.pausaEn ? t('ind.seguir') : t('ind.pausar');
      btnOcultar.textContent = ref.oculto ? t('ind.mostrar') : t('ind.ocultar');
    }
    if (txt !== ultimoTexto) { reloj.textContent = txt; etiqueta.textContent = et; ultimoTexto = txt; }
    setTimeout(() => requestAnimationFrame(bucle), 200);
  };
  bucle();
  pedirWakeLock();
  const visibilidad = () => { if (document.visibilityState === 'visible') pedirWakeLock(); };
  document.addEventListener('visibilitychange', visibilidad);
  return () => { vivo = false; soltarWakeLock(); document.removeEventListener('visibilitychange', visibilidad); };
}
