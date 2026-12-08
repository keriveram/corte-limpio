import { t } from '../../i18n/i18n.js';
import { N } from './reglas.js';

function mapaSVG(mapa, num, ctx, estrellas) {
  const T = 16, P = 6, S = N * T + 2 * P;
  const j = (i) => (ctx.jitter(num * 1000 + i) * 0.8).toFixed(1);
  let k = 0;
  const lineas = [];
  // Borde exterior
  lineas.push(`<rect x="${P}" y="${P}" width="${N * T}" height="${N * T}" class="lab-borde"/>`);
  for (let c = 0; c < N * N; c++) {
    const x = c % N, y = Math.floor(c / N);
    const x0 = P + x * T, y0 = P + y * T;
    if (x < N - 1 && !(mapa.celdas[c] & 2)) lineas.push(`<line x1="${x0 + T}" y1="${y0}" x2="${(x0 + T + +j(k++)).toFixed(1)}" y2="${y0 + T}"/>`);
    if (y < N - 1 && !(mapa.celdas[c] & 4)) lineas.push(`<line x1="${x0}" y1="${y0 + T}" x2="${x0 + T}" y2="${(y0 + T + +j(k++)).toFixed(1)}"/>`);
  }
  const puntos = [];
  for (let c = 0; c < N * N; c++) {
    const cx = P + (c % N) * T + T / 2, cy = P + Math.floor(c / N) * T + T / 2;
    if (mapa.marcas.includes(c)) puntos.push(`<circle cx="${cx}" cy="${cy}" r="5.5" class="lab-marca"/>`);
    else puntos.push(estrellas ? `<circle cx="${cx}" cy="${cy}" r="1.3" class="lab-punto"/>` : `<rect x="${cx - 1}" y="${cy - 1}" width="2" height="2" class="lab-punto"/>`);
  }
  return `<figure class="lab-mapa${estrellas ? ' lab-mapa--estelar' : ''}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="mapa ${num}">${lineas.join('')}${puntos.join('')}</svg><figcaption>${t('laberinto.mapa', { n: num })}</figcaption></figure>`;
}

export function paginaManual(reglas, ctx) {
  const estrellas = ctx.tono === 'astronomico';
  const mapas = reglas.mapas.map((m, i) => mapaSVG(m, i + 1, ctx, estrellas)).join('');
  return `<p>${t('laberinto.intro')}</p><p>${t('laberinto.marcas')}</p><p class="nota">${t('laberinto.error')}</p><div class="lab-galeria">${mapas}</div><p class="ejemplo">${t('laberinto.consejo')}</p>`;
}
