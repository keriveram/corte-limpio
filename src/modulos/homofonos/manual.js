import { t } from '../../i18n/i18n.js';
import { tabla, esc } from '../../manual/html.js';
import { PALABRAS_PANTALLA, PALABRAS_BOTON, POSICIONES6 } from './reglas.js';

const mostrar = (w) => (w === '' ? `<i>${t('homofonos.vacia')}</i>` : `<b>${esc(w)}</b>${w.includes(' ') ? ' <small>' + t('homofonos.dosPalabras') + '</small>' : ''}`);

export function paginaManual(reglas, ctx) {
  // Paso 1: en dos columnas para que quepa en el celular.
  const filas1 = PALABRAS_PANTALLA.map((w) => [mostrar(w), t('homofonos.pos.' + POSICIONES6[reglas.leer[w]])]);
  const mitad = Math.ceil(filas1.length / 2);
  const t1 = `<div class="dos-col">${tabla([t('homofonos.pantalla'), t('homofonos.lea')], filas1.slice(0, mitad), 'tabla--compacta')}${tabla([t('homofonos.pantalla'), t('homofonos.lea')], filas1.slice(mitad), 'tabla--compacta')}</div>`;
  const filas2 = PALABRAS_BOTON.map((w) => [mostrar(w), reglas.listas[w].map(esc).join(', ')]);
  return `<p>${t('homofonos.intro')}</p>
<h3>${t('homofonos.paso1')}</h3><p>${t('homofonos.paso1txt')}</p>${t1}
<h3>${t('homofonos.paso2')}</h3><p>${t('homofonos.paso2txt')}</p>${tabla([t('homofonos.boton'), t('homofonos.lista')], filas2, 'tabla--compacta')}
<p class="ejemplo">${t('homofonos.consejo')}</p>`;
}
