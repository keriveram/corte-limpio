// Verificación de sincronía: los dos se dicen el código en voz alta. Luego, preparar la lectura.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { codigoVerificacion } from '../core/verificacion.js';

export function enlaceIndicador(e) {
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('rol', 'indicador');
  u.searchParams.set('exp', String(e.exp));
  u.searchParams.set('niv', String(e.nivel));
  if (e.edicion) u.searchParams.set('ed', e.edicion);
  return u.toString();
}

/** @param {HTMLElement} raiz @param {any} app */
export function montarVerificacion(raiz, app) {
  const e = app.estado;
  const codigo = codigoVerificacion(e.exp, e.nivel, e.edicion || '');
  const exp = app.datos.expedientes.find((x) => x.numero === e.exp);
  const esDes = e.rol === 'desarmador';
  const aviso = el('p', { class: 'aviso-copiado', role: 'status' });

  const copiar = async () => {
    const url = enlaceIndicador(e);
    try {
      if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) await navigator.share({ title: t('app.titulo'), text: t('verif.mensajeCompartir'), url });
      else { await navigator.clipboard.writeText(url); aviso.textContent = t('verif.copiado'); }
    } catch {
      aviso.textContent = url;
    }
  };

  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'verificacion' }, [
      el('button', { class: 'enlace-seco atras', onclick: () => app.ir('seleccion') }, '< ' + t('app.atras')),
      el('p', { class: 'etiqueta-rol' }, t('seleccion.eres', { rol: t('rol.' + e.rol) })),
      el('p', { class: 'resumen-eleccion' }, t('verif.resumen', { exp: e.exp, nombre: exp.nombre, nivel: e.nivel, nombreNivel: t('niveles.' + e.nivel + '.nombre'), ed: e.edicion || t('manual.edicionEstandar') })),
      esDes
        ? el('div', { class: 'calcomania', 'data-codigo': codigo }, [el('span', {}, t('verif.calcomania')), el('strong', {}, codigo)])
        : el('div', { class: 'sello-grande', 'data-codigo': codigo }, [el('span', {}, t('verif.sello')), el('strong', {}, codigo)]),
      el('p', { class: 'texto-seco' }, t('verif.instruccion')),
      el('p', { class: 'texto-seco' }, t('verif.siNo')),
      esDes ? el('button', { class: 'placa', 'data-accion': 'copiar-enlace', onclick: copiar }, t('verif.copiarEnlace')) : null,
      aviso,
      el('button', { class: 'placa placa--sodio', 'data-accion': 'coincide', onclick: () => app.ir('preparar') }, t('verif.coincide')),
    ]),
  ]));
}

/** Pantalla de cuenta "3, 2, 1" antes de la lectura. */
export function montarPreparar(raiz, app) {
  const e = app.estado;
  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'preparar' }, [
      el('button', { class: 'enlace-seco atras', onclick: () => app.ir('verificacion') }, '< ' + t('app.atras')),
      el('h2', { class: 'titulo-seccion' }, t('lectura.titulo')),
      el('p', { class: 'texto-seco' }, t(e.rol === 'desarmador' ? 'lectura.explicaDes' : 'lectura.explicaInd')),
      el('p', { class: 'cuenta-grande' }, t('lectura.cuenta')),
      el('button', { class: 'placa placa--alerta placa--grande', 'data-accion': 'empezar-lectura', onclick: () => app.empezarLectura() }, t('lectura.empezar')),
    ]),
  ]));
}
