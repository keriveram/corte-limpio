import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { tabla } from '../../manual/html.js';
import { COLORES_BANDA } from './reglas.js';

export function paginaManual(reglas, ctx) {
  const f = ctx.filtro || ((x) => x);
  const [a, b, c] = reglas.limites;
  const filas = [
    [t('resistencias.menosDe', { x: a }), `<b>${reglas.terminales[0]}</b>`],
    [t('resistencias.entre', { x: a, y: b }), `<b>${reglas.terminales[1]}</b>`],
    [t('resistencias.entre', { x: b, y: c }), `<b>${reglas.terminales[2]}</b>`],
    [t('resistencias.desde', { x: c }), `<b>${reglas.terminales[3]}</b>`],
  ];
  const doble = reglas.dobleSi ? `<p>${f(t('resistencias.doble', { borde: textoCondicion(reglas.dobleSi) }))}</p>` : '';
  return `<p>${t('resistencias.intro')}</p>
<ol class="reglas"><li>${t('resistencias.p1')}</li><li>${t('resistencias.p2')}</li><li>${t('resistencias.p3')}</li></ol>${doble}
${tabla([t('resistencias.corriente'), t('resistencias.terminal')], filas)}
<p class="ejemplo">${t('resistencias.ejemplo')}</p>`;
}

export function apendice() {
  const filas = COLORES_BANDA.map((c, i) => [`<span class="muestra muestra--${c}"></span> ${t('comun.color.' + c)}`, String(i), i <= 2 ? '×' + [1, 10, 100][i] : '']);
  return `<h3>${t('resistencias.apendiceTitulo')}</h3><p>${t('resistencias.apendiceTxt')}</p>${tabla([t('resistencias.color'), t('resistencias.cifra'), t('resistencias.multiplicador')], filas, 'tabla--compacta')}<p>${t('resistencias.ohm')}</p>`;
}
