import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { listaReglas, tabla, capitalizar } from '../../manual/html.js';
import { COLORES_TIRA } from './reglas.js';

function textoCond(c) {
  const p = { c: c.c ? t('comun.color.' + c.c) : '', w: c.w || '', borde: c.borde ? textoCondicion(c.borde) : '' };
  return t('pulsador.cond.' + c.tipo, p);
}

export function paginaManual(reglas, ctx) {
  const f = ctx.filtro || ((x) => x);
  const items = reglas.lista.map((r) => `${textoCond(r.cond)}: <b>${t('pulsador.dec.' + r.decision)}</b>.`);
  items.push(capitalizar(t('pulsador.otroCaso', { dec: `<b>${t('pulsador.dec.' + reglas.otroCaso)}</b>` })));
  const filas = COLORES_TIRA.map((c) => [`<span class="muestra muestra--${c}"></span> ${t('comun.color.' + c)}`, `<b>${reglas.tira[c]}</b>`]);
  const ajuste = reglas.ajuste ? `<p>${t('pulsador.ajuste', { borde: textoCondicion(reglas.ajuste.borde), suma: reglas.ajuste.suma })}</p>` : '';
  return `<p>${t('pulsador.intro')}</p>
<h3>${t('pulsador.paso1')}</h3>${listaReglas(items.map(f))}
<h3>${t('pulsador.paso2')}</h3><p>${t('pulsador.mantener')}</p>${tabla([t('pulsador.colTira'), t('pulsador.colDigito')], filas)}${ajuste}
<p class="ejemplo">${t('pulsador.ejemplo')}</p>`;
}
