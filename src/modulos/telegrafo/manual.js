import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { tabla } from '../../manual/html.js';
import { MORSE, textoFrec } from './reglas.js';

const pintar = (cod) => cod.replace(/\./g, '•').replace(/-/g, '▬');

export function paginaManual(reglas, ctx) {
  const f = ctx.filtro || ((x) => x);
  const filas = reglas.filas.map((x) => [x.palabra, textoFrec(x.frec) + ' MHz']);
  const corr = reglas.corrimientoSi ? `<p>${f(t('telegrafo.corrimiento', { borde: textoCondicion(reglas.corrimientoSi) }))}</p>` : '';
  return `<p>${t('telegrafo.intro')}</p>
<ol class="reglas"><li>${t('telegrafo.p1')}</li><li>${t('telegrafo.p2')}</li><li>${t('telegrafo.p3')}</li></ol>${corr}
<div class="dos-col">${tabla([t('telegrafo.palabra'), t('telegrafo.frecuencia')], filas.slice(0, 8), 'tabla--compacta')}${tabla([t('telegrafo.palabra'), t('telegrafo.frecuencia')], filas.slice(8), 'tabla--compacta')}</div>
<p class="nota">${t('telegrafo.nota')}</p>`;
}

export function apendice() {
  const letras = Object.keys(MORSE);
  const filas = [];
  for (let i = 0; i < 13; i++) filas.push([letras[i], pintar(MORSE[letras[i]]), letras[i + 13], pintar(MORSE[letras[i + 13]])]);
  return `<h3>${t('telegrafo.apendiceTitulo')}</h3><p>${t('telegrafo.apendiceTxt')}</p>${tabla(['', 'Morse', '', 'Morse'], filas, 'tabla--compacta tabla--morse')}`;
}
