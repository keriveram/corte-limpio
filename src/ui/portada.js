import { t } from '../i18n/i18n.js';
import { VERSION_REGLAS, VERSION_APP } from '../version.js';
import { el } from './dom.js';

/** @param {HTMLElement} raiz @param {import('../main.js').App} app */
export function montarPortada(raiz, app) {
  const nodo = el('main', { class: 'cuarto' }, [
    el('section', { class: 'portada' }, [
      el('h1', { class: 'portada__cinta' }, t('app.titulo')),
      el('p', { class: 'portada__frase' }, t('app.frase')),
      el('p', { class: 'portada__aviso' }, t('app.aviso')),
      el('div', { class: 'portada__acciones' }, [
        el('button', { class: 'placa placa--sodio', 'data-accion': 'empezar', onclick: () => app.ir('rol') }, t('app.empezar')),
        el('button', { class: 'placa', 'data-accion': 'como-jugar', onclick: () => app.ir('comoJugar') }, t('app.comoJugar')),
        el('button', { class: 'placa', 'data-accion': 'ajustes', onclick: () => app.ir('ajustes') }, t('app.ajustes')),
      ]),
      el('p', { class: 'version' }, t('app.version', { reglas: VERSION_REGLAS, app: VERSION_APP })),
    ]),
  ]);
  raiz.append(nodo);
}
