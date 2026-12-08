import { t } from '../../i18n/i18n.js';
import { tabla } from '../../manual/html.js';
import { CLAVES, MODULO_DE } from './reglas.js';

export function paginaManual(reglas, ctx) {
  const ids = ctx.ids || [];
  const claves = CLAVES.filter((c) => {
    const m = MODULO_DE(c);
    if (m) return ids.includes(m);
    if (c === 'global.erroresCapa2') return true;
    return true;
  });
  const anotar = claves.map((c) => `<li>${t('recuerdos.anotar.' + c)}</li>`).join('');
  const filas = claves.map((c) => [`<b>${reglas.codigos[c]}</b>`, t('recuerdos.pregunta.' + c)]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return `<p>${t('nucleo.intro')}</p>
<div class="errata"><h3>${t('nucleo.queAnotar')}</h3><ul class="reglas">${anotar}</ul><p class="nota">${t('nucleo.repetidos')}</p></div>
<h3>${t('nucleo.preguntas')}</h3>${tabla([t('nucleo.codigo'), t('nucleo.pregunta')], filas, 'tabla--compacta')}
<p class="nota">${t('nucleo.error')}</p>`;
}
