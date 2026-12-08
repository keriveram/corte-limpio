import { t } from '../../i18n/i18n.js';
import { tabla } from '../../manual/html.js';
import { N_ETAPAS } from './reglas.js';

const ord = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta'];

function textoRegla(r) {
  switch (r.tipo) {
    case 'posicion': return t('registro.r.posicion', { k: r.k });
    case 'etiqueta': return t('registro.r.etiqueta', { k: r.k });
    case 'posicionDe': return t('registro.r.posicionDe', { e: r.e });
    case 'etiquetaDe': return t('registro.r.etiquetaDe', { e: r.e });
    default: return '';
  }
}

export function paginaManual(reglas, ctx) {
  const filas = [];
  for (let s = 0; s < N_ETAPAS; s++) {
    filas.push([`<b>${t('registro.etapa', { n: s + 1 })}</b>`, ...[1, 2, 3, 4].map((d) => textoRegla(reglas.etapas[s][d]))]);
  }
  return `<p>${t('registro.intro')}</p><p>${t('registro.posiciones')}</p>
${tabla([t('registro.colEtapa'), ...[1, 2, 3, 4].map((d) => t('registro.colPantalla', { d }))], filas, 'tabla--compacta tabla--registro')}
<p class="nota">${t('registro.leyenda')}</p><p class="nota">${t('registro.error')}</p><p class="ejemplo">${t('registro.consejo')}</p>`;
}

export { ord };
