import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { glifoSVG } from './formas.js';

export function paginaManual(reglas, ctx) {
  const cols = reglas.columnas.map((col, i) => {
    const celdas = col.map((g, j) => `<div class="glifo-celda">${glifoSVG(g, 44, (k) => ctx.jitter(i * 97 + j * 13 + k))}</div>`).join('');
    return `<div class="glifo-col"><div class="glifo-col__num">${i + 1}</div>${celdas}</div>`;
  }).join('');
  const inv = reglas.invertir ? `<p>${(ctx.filtro || ((x) => x))(t('glifos.invertir', { borde: textoCondicion(reglas.invertir) }))}</p>` : `<p>${t('glifos.sinInvertir')}</p>`;
  return `<p>${t('glifos.intro')}</p><p>${t('glifos.orden')}</p>${inv}<div class="glifo-tabla">${cols}</div><p class="ejemplo">${t('glifos.consejo')}</p>`;
}
