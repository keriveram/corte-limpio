// "Cómo jugar": versión corta de la guía de usuario, dentro del juego.
import { t, tr } from '../i18n/i18n.js';
import { el } from './dom.js';

/** @param {HTMLElement} raiz @param {any} app */
export function montarComoJugar(raiz, app) {
  const secciones = tr('guia.secciones') || [];
  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'guia' }, [
      el('button', { class: 'enlace-seco atras', onclick: () => app.ir('portada') }, '< ' + t('app.atras')),
      el('h2', { class: 'titulo-seccion' }, t('guia.titulo')),
      ...secciones.flatMap((s) => [el('h3', { class: 'guia__sub' }, s.titulo), ...s.parrafos.map((x) => el('p', { class: 'texto-seco' }, x))]),
      el('button', { class: 'placa placa--sodio', onclick: () => app.ir('rol') }, t('app.empezar')),
    ]),
  ]));
}
