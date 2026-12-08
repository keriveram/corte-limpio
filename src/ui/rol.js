import { t } from '../i18n/i18n.js';
import { el } from './dom.js';

/** @param {HTMLElement} raiz @param {import('../main.js').App} app */
export function montarRol(raiz, app) {
  const elegir = (rol) => { app.estado.rol = rol; app.ir('seleccion'); };
  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'rol' }, [
      el('button', { class: 'enlace-seco atras', onclick: () => app.ir('portada') }, '< ' + t('app.atras')),
      el('h2', { class: 'rol__titulo' }, t('rol.titulo')),
      el('button', { class: 'rol__opcion rol__opcion--desarmador', 'data-rol': 'desarmador', onclick: () => elegir('desarmador') }, [
        el('strong', {}, t('rol.desarmador')), el('span', {}, t('rol.desarmadorDesc')),
      ]),
      el('button', { class: 'rol__opcion rol__opcion--indicador', 'data-rol': 'indicador', onclick: () => elegir('indicador') }, [
        el('strong', {}, t('rol.indicador')), el('span', {}, t('rol.indicadorDesc')),
      ]),
    ]),
  ]));
}
