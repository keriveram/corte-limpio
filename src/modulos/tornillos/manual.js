import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { CABEZAS } from './reglas.js';

export function cabezaSVG(c, tam = 34) {
  const fig = {
    ranura: '<line x1="8" y1="17" x2="26" y2="17"/>',
    cruz: '<line x1="10" y1="17" x2="24" y2="17"/><line x1="17" y1="10" x2="17" y2="24"/>',
    estrella: '<polygon points="17,9 19,15 25,15 20,19 22,25 17,21 12,25 14,19 9,15 15,15" class="relleno"/>',
    hexagono: '<polygon points="17,10 23,13.5 23,20.5 17,24 11,20.5 11,13.5" class="relleno"/>',
    cuadrado: '<rect x="12" y="12" width="10" height="10" class="relleno"/>',
  }[c];
  return `<svg class="cabeza" viewBox="0 0 34 34" width="${tam}" height="${tam}" role="img" aria-label="${c}"><circle cx="17" cy="17" r="14"/>${fig}</svg>`;
}

export function paginaManual(reglas) {
  const orden = reglas.prioridad.map((c, i) => `<li>${cabezaSVG(c)} <b>${t('tornillos.cabeza.' + c)}</b></li>`).join('');
  const esquina = t('tornillos.esquina.' + reglas.empiezaEn);
  return `<p>${t('tornillos.intro')}</p>
<h3>${t('tornillos.paso1')}</h3><ol class="reglas lista-cabezas">${orden}</ol>
<h3>${t('tornillos.paso2')}</h3><p>${t('tornillos.empate', { esquina })}</p>
<p>${t('tornillos.anti', { borde: textoCondicion(reglas.antihorarioSi) })}</p>
<p class="nota">${t('tornillos.error')}</p>`;
}

export { CABEZAS };
