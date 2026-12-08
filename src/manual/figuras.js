// Figuras SVG para el manual (puertos y fabricantes). Trazo "a mano" con desvío determinista.

export function puertoSVG(tipo, w = 70, h = 36) {
  const s = (inner) => `<svg class="fig-puerto" viewBox="0 0 56 30" width="${w}" height="${h}" role="img" aria-label="${tipo}">${inner}</svg>`;
  switch (tipo) {
    case 'peine': return s('<rect x="2" y="5" width="52" height="20" rx="1"/>' + [0, 1, 2, 3, 4, 5].map((i) => `<rect class="pin" x="${7 + i * 8}" y="9" width="3" height="10"/>`).join(''));
    case 'tridente': return s('<circle cx="28" cy="15" r="12"/><rect class="pin" x="21" y="8" width="3" height="9"/><rect class="pin" x="27" y="6" width="3" height="9"/><rect class="pin" x="33" y="8" width="3" height="9"/><rect class="pin" x="20" y="19" width="17" height="2"/>');
    case 'medialuna': return s('<path d="M10 24 A 18 18 0 0 1 46 24 Z"/><rect class="pin" x="22" y="15" width="12" height="3"/>');
    case 'escalera': return s('<path d="M2 26 V18 H16 V10 H32 V4 H54 V26 Z"/>' + [0, 1, 2, 3].map((i) => `<rect class="pin" x="${10 + i * 11}" y="19" width="3" height="3"/>`).join(''));
    case 'ojo': return s('<circle cx="28" cy="15" r="13"/><circle cx="28" cy="15" r="5"/><circle class="pin" cx="28" cy="15" r="2"/>');
    case 'cuna': return s('<path d="M6 3 H50 L42 27 H14 Z"/><rect class="pin" x="20" y="10" width="3" height="8"/><rect class="pin" x="33" y="10" width="3" height="8"/>');
    default: return '';
  }
}

export function figuraSVG(figura, tam = 40) {
  const c = 20, r = 17;
  const reg = (n, giro) => Array.from({ length: n }, (_, i) => {
    const a = giro + (i * 2 * Math.PI) / n;
    return `${(c + r * Math.cos(a)).toFixed(1)},${(c + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  let pts;
  switch (figura) {
    case 'triangulo': pts = reg(3, -Math.PI / 2); break;
    case 'cuadrado': pts = '4,4 36,4 36,36 4,36'; break;
    case 'pentagono': pts = reg(5, -Math.PI / 2); break;
    case 'hexagono': pts = reg(6, 0); break;
    case 'rombo': pts = '20,2 38,20 20,38 2,20'; break;
    default: pts = reg(8, 0);
  }
  return `<svg class="fig-figura" viewBox="0 0 40 40" width="${tam}" height="${tam}" role="img" aria-label="${figura}"><polygon points="${pts}"/></svg>`;
}
