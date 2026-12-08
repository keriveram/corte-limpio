// Dibujos pequeños reutilizables: puertos, figuras de fabricante, candado y dígitos de 7 segmentos.

/** Puertos inventados, de unos 52×26 px. */
export function dibujarPuerto(p, tipo, x, y) {
  const fondo = 'sombra', borde = 'metalClaro', pin = 'dorado';
  switch (tipo) {
    case 'peine':
      p.rect(x, y + 4, 52, 20, borde); p.rect(x + 2, y + 6, 48, 16, fondo);
      for (let i = 0; i < 6; i++) p.rect(x + 5 + i * 8, y + 8, 3, 10, pin);
      break;
    case 'tridente':
      p.circulo(x + 26, y + 14, 12, borde); p.circulo(x + 26, y + 14, 10, fondo);
      p.rect(x + 19, y + 7, 3, 9, pin); p.rect(x + 25, y + 5, 3, 9, pin); p.rect(x + 31, y + 7, 3, 9, pin);
      p.rect(x + 18, y + 18, 17, 2, pin);
      break;
    case 'medialuna':
      p.circulo(x + 26, y + 20, 15, borde); p.circulo(x + 26, y + 20, 13, fondo);
      p.rect(x + 8, y + 21, 36, 10, 'metalOscuro');
      p.rect(x + 20, y + 13, 12, 3, pin);
      break;
    case 'escalera':
      p.poligono([[x, y + 24], [x, y + 16], [x + 14, y + 16], [x + 14, y + 8], [x + 30, y + 8], [x + 30, y + 2], [x + 52, y + 2], [x + 52, y + 24]], borde);
      p.poligono([[x + 2, y + 22], [x + 2, y + 18], [x + 16, y + 18], [x + 16, y + 10], [x + 32, y + 10], [x + 32, y + 4], [x + 50, y + 4], [x + 50, y + 22]], fondo);
      for (let i = 0; i < 4; i++) p.rect(x + 8 + i * 11, y + 18, 3, 3, pin);
      break;
    case 'ojo':
      p.circulo(x + 26, y + 13, 13, borde); p.circulo(x + 26, y + 13, 11, fondo);
      p.circulo(x + 26, y + 13, 5, 'metalOscuro'); p.circulo(x + 26, y + 13, 2, pin);
      break;
    case 'cuna':
      p.poligono([[x + 4, y + 2], [x + 48, y + 2], [x + 40, y + 24], [x + 12, y + 24]], borde);
      p.poligono([[x + 7, y + 4], [x + 45, y + 4], [x + 38, y + 22], [x + 14, y + 22]], fondo);
      p.rect(x + 18, y + 9, 3, 8, pin); p.rect(x + 31, y + 9, 3, 8, pin);
      break;
    default: break;
  }
}

/** Figura geométrica del fabricante, en un cuadro de tam×tam. */
export function dibujarFigura(p, figura, x, y, tam, c) {
  const cx = x + tam / 2, cy = y + tam / 2, r = tam / 2 - 1;
  const reg = (n, giro) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = giro + (i * 2 * Math.PI) / n;
      pts.push([Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]);
    }
    return pts;
  };
  let pts;
  switch (figura) {
    case 'triangulo': pts = reg(3, -Math.PI / 2); break;
    case 'cuadrado': pts = [[x + 3, y + 3], [x + tam - 3, y + 3], [x + tam - 3, y + tam - 3], [x + 3, y + tam - 3]]; break;
    case 'pentagono': pts = reg(5, -Math.PI / 2); break;
    case 'hexagono': pts = reg(6, 0); break;
    case 'rombo': pts = [[cx, y + 1], [x + tam - 1, cy], [cx, y + tam - 1], [x + 1, cy]]; break;
    default: pts = reg(8, 0);
  }
  p.poligono(pts, c);
}

/** Candado pequeño (16×16). */
export function dibujarCandado(p, x, y) {
  p.rect(x + 3, y, 10, 2, 'metalClaro'); p.rect(x + 3, y, 2, 8, 'metalClaro'); p.rect(x + 11, y, 2, 8, 'metalClaro');
  p.rect(x, y + 7, 16, 10, 'ledAmbar'); p.rect(x, y + 15, 16, 2, 'cafe');
  p.rect(x + 7, y + 10, 2, 4, 'sombra');
}

// Segmentos: a b c d e f g
const SEG = {
  0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g',
};

/** Reloj de 7 segmentos "MM:SS" (cada dígito 18×32). */
export function sieteSegmentos(p, texto, x, y, on, off) {
  let cx = x;
  for (const ch of texto) {
    if (ch === ':') {
      p.rect(cx + 2, y + 9, 4, 4, on); p.rect(cx + 2, y + 20, 4, 4, on);
      cx += 9; continue;
    }
    const segs = SEG[ch] || '';
    const dib = (s, rx, ry, w, h) => p.rect(cx + rx, y + ry, w, h, segs.includes(s) ? on : off);
    dib('a', 3, 0, 14, 3); dib('g', 3, 14, 14, 3); dib('d', 3, 29, 14, 3);
    dib('f', 0, 3, 3, 11); dib('b', 17, 3, 3, 11); dib('e', 0, 17, 3, 12); dib('c', 17, 17, 3, 12);
    cx += 23;
  }
}
