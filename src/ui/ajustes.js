// Ajustes: volumen, efectos visuales, modo daltónico y tamaño del texto del manual.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { leer, escribir } from '../core/persistencia.js';
import { volumen, aplicarVolumen, desbloquear } from '../audio/sintetizador.js';
import { sonar } from '../audio/sonidos.js';

const reducir = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ajustes = leer('ajustes', { efectos: !reducir, daltonico: false, tamManual: 17, peligros: true });

export function guardarAjustes() {
  escribir('ajustes', ajustes);
  document.documentElement.style.setProperty('--tam-manual', ajustes.tamManual + 'px');
  document.body.classList.toggle('sin-efectos', !ajustes.efectos);
}

function deslizador(id, etiqueta, valor, min, max, alCambiar) {
  const input = el('input', { type: 'range', id, min: String(min), max: String(max), value: String(valor), class: 'deslizador' });
  input.addEventListener('input', () => alCambiar(Number(input.value)));
  return el('label', { class: 'ajuste', for: id }, [el('span', {}, etiqueta), input]);
}

function casilla(id, etiqueta, valor, alCambiar) {
  const input = el('input', { type: 'checkbox', id, class: 'casilla' });
  input.checked = !!valor;
  input.addEventListener('change', () => alCambiar(input.checked));
  return el('label', { class: 'ajuste ajuste--casilla', for: id }, [input, el('span', {}, etiqueta)]);
}

/** @param {HTMLElement} raiz @param {any} app */
export function montarAjustes(raiz, app, params = {}) {
  const volver = () => (params.volver ? params.volver() : app.ir('portada'));
  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'ajustes' }, [
      el('button', { class: 'enlace-seco atras', onclick: volver }, '< ' + t('app.atras')),
      el('h2', { class: 'titulo-seccion' }, t('ajustes.titulo')),
      deslizador('vol-general', t('ajustes.general'), volumen.general, 0, 100, (v) => { desbloquear(); volumen.general = v; aplicarVolumen(); }),
      deslizador('vol-efectos', t('ajustes.efectos'), volumen.efectos, 0, 100, (v) => { volumen.efectos = v; aplicarVolumen(); sonar('tecla'); }),
      deslizador('vol-ambiente', t('ajustes.ambiente'), volumen.ambiente, 0, 100, (v) => { volumen.ambiente = v; aplicarVolumen(); }),
      casilla('silencio', t('ajustes.silencio'), volumen.silencio, (v) => { volumen.silencio = v; aplicarVolumen(); }),
      casilla('efectos-visuales', t('ajustes.efectosVisuales'), ajustes.efectos, (v) => { ajustes.efectos = v; guardarAjustes(); }),
      casilla('peligros', t('ajustes.peligros'), ajustes.peligros, (v) => { ajustes.peligros = v; guardarAjustes(); }),
      casilla('daltonico', t('ajustes.daltonico'), ajustes.daltonico, (v) => { ajustes.daltonico = v; guardarAjustes(); }),
      deslizador('tam-manual', t('ajustes.tamManual'), ajustes.tamManual, 14, 24, (v) => { ajustes.tamManual = v; guardarAjustes(); }),
      el('p', { class: 'muestra-texto manual' }, t('ajustes.muestraManual')),
      el('button', { class: 'placa', onclick: () => { desbloquear(); sonar('resuelto'); } }, t('ajustes.probar')),
    ]),
  ]));
}
