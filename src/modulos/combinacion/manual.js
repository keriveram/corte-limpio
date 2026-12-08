import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';

export function paginaManual(reglas, ctx) {
  const f = ctx.filtro || ((x) => x);
  const cols = [0, 1, 2].map((c) => reglas.lista.slice(c * 10, c * 10 + 10));
  const lista = `<div class="dos-col lista-palabras">${cols.map((c, k) => `<ol class="palabras" start="${k * 10 + 1}">${c.map((p) => `<li>${p}</li>`).join('')}</ol>`).join('')}</div>`;
  const rev = reglas.alReves ? `<p>${f(t('combinacion.alReves', { borde: textoCondicion(reglas.alReves) }))}</p>` : '';
  return `<p>${t('combinacion.intro')}</p>
<ol class="reglas"><li>${t('combinacion.p1')}</li><li>${t('combinacion.p2')}</li><li>${t('combinacion.p3')}</li></ol>${rev}
${lista}
<p class="ejemplo">${t('combinacion.consejo')}</p>`;
}
