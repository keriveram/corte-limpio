import { ledDe } from '../comun.js';
import { N } from './reglas.js';

const GX = 25, GY = 12, T = 13;
const FLECHAS = [['izquierda', 8], ['arriba', 38], ['abajo', 68], ['derecha', 98]];

function flecha(p, dir, x, y, c) {
  const cx = x + 13, cy = y + 12;
  const pts = { arriba: [[cx, cy - 6], [cx + 6, cy + 4], [cx - 6, cy + 4]], abajo: [[cx, cy + 6], [cx + 6, cy - 4], [cx - 6, cy - 4]],
    izquierda: [[cx - 6, cy], [cx + 4, cy - 6], [cx + 4, cy + 6]], derecha: [[cx + 6, cy], [cx - 4, cy - 6], [cx - 4, cy + 6]] }[dir];
  p.poligono(pts, c);
}

export function dibujar(estado, p, t, ctxJ = {}) {
  p.placa(ledDe(estado, t));
  p.rect(GX - 3, GY - 3, N * T + 6, N * T + 6, 'sombra');
  p.rect(GX - 1, GY - 1, N * T + 2, N * T + 2, ctxJ.estelar ? '#05060e' : 'pantalla');
  for (let c = 0; c < N * N; c++) {
    const x = GX + (c % N) * T + 6, y = GY + Math.floor(c / N) * T + 6;
    if (estado.marcas.includes(c)) { p.circulo(x, y, 4, 'pantallaTexto', false); p.circulo(x, y, 3, 'pantallaTexto', false); }
    else p.pixel(x, y, ctxJ.estelar ? (c * 7) % 5 === 0 ? 'luz' : 'pantallaTenue' : 'pantallaTenue');
  }
  // Meta (triángulo) y jugador (cuadro)
  const gx = GX + (estado.meta % N) * T + 6, gy = GY + Math.floor(estado.meta / N) * T + 6;
  if (!estado.resuelto) p.poligono([[gx, gy - 4], [gx + 4, gy + 3], [gx - 4, gy + 3]], 'ledRojo');
  const jx = GX + (estado.pos % N) * T + 6, jy = GY + Math.floor(estado.pos / N) * T + 6;
  p.rect(jx - 2, jy - 2, 5, 5, estado.resuelto ? 'ledVerde' : 'blanco');
  for (const [dir, x] of FLECHAS) {
    const abajo = estado.hundido === dir && t - estado.hundidoEn < 150;
    p.rect(x, 98, 26, 24, 'sombra');
    p.rect(x + 1, 99 + (abajo ? 1 : 0), 24, 21, 'plasticoClaro');
    flecha(p, dir, x, 98 + (abajo ? 1 : 0), 'luz');
  }
}

export function zonas() {
  return FLECHAS.map(([dir, x]) => ({ id: dir, x, y: 98, w: 26, h: 24 }));
}
