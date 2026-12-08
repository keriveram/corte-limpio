import { t, tr } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { listaReglas, capitalizar } from '../../manual/html.js';
import { CANTIDADES } from './reglas.js';

const ord = (k) => tr('comun.ordinales')[k - 1];
const cS = (c) => t('comun.color.' + c);
const cP = (c) => t('comun.colorPlural.' + c);

export function textoCondCable(cond) {
  const p = { c: cP(cond.c || 'rojo'), c2: cP(cond.c2 || 'rojo'), borde: cond.borde ? textoCondicion(cond.borde) : '' };
  if (cond.tipo === 'unoColor' || cond.tipo === 'variosColor' || cond.tipo === 'ultimoColor' || cond.tipo === 'primeroColor' || cond.tipo === 'bordeConColor') p.c = cS(cond.c);
  return t('cables.cond.' + cond.tipo, p);
}

export function textoAccionCable(acc) {
  return t('cables.acc.' + acc.tipo, { ordinal: acc.k ? ord(acc.k) : '', c: acc.c ? cS(acc.c) : '' });
}

/** @param {any} reglas @param {any} ctx */
export function paginaManual(reglas, ctx) {
  const bloques = CANTIDADES.map((n) => {
    const items = reglas.porCantidad[n].map((r) => `${textoCondCable(r.cond)}, ${textoAccionCable(r.accion)}.`);
    items.push(capitalizar(t('cables.otroCaso', { ordinal: ord(reglas.otroCaso[n]) })));
    return `<div class="bloque"><h3>${t('cables.siHay', { n })}</h3>${listaReglas(items.map(ctx.filtro || ((x) => x)))}</div>`;
  });
  return `<p>${t('cables.intro')}</p><p class="nota">${t('cables.orden')}</p>${bloques.join('')}<p class="ejemplo">${t('cables.ejemplo')}</p>`;
}
