import { t } from '../../i18n/i18n.js';
import { textoCondicion } from '../../core/condiciones.js';
import { tabla, capitalizar } from '../../manual/html.js';
import { ACTIVA_MS } from './reglas.js';

export function paginaManual(reglas) {
  const filas = reglas.preguntas.map((q) => [`<b>${q.codigo}</b>`, '¿' + capitalizar(textoCondicion(q.cond)) + '?']);
  return `<p>${t('valvula.intro', { s: ACTIVA_MS / 1000 })}</p>${tabla([t('valvula.codigo'), t('valvula.pregunta')], filas, 'tabla--compacta')}<p class="nota">${t('valvula.nota')}</p>`;
}
