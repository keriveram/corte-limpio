import { ledDe } from '../comun.js';
import { POR_RODILLO } from './reglas.js';

export const RX = (i) => 10 + i * 22;

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t));
  p.rect(6, 36, 116, 44, 'sombra');
  for (let i = 0; i < 5; i++) {
    const x = RX(i), r = estado.rodillos[i], k = estado.pos[i];
    const arriba = estado.apretado === 'a' + i, abajo = estado.apretado === 'b' + i;
    // Flechas
    p.rect(x, 16 + (arriba ? 1 : 0), 20, 16, 'plasticoClaro'); p.rect(x, 16, 20, 1, 'metalClaro');
    p.poligono([[x + 10, 20], [x + 4, 27], [x + 16, 27]], 'luz');
    p.rect(x, 84 + (abajo ? 1 : 0), 20, 16, 'plasticoClaro'); p.rect(x, 84, 20, 1, 'metalClaro');
    p.poligono([[x + 4, 89], [x + 16, 89], [x + 10, 96]], 'luz');
    // Rodillo: letra actual grande, vecinas tenues
    p.bandas(x, 38, 20, 20, '#b9ae8c', '#e8dfc2');
    p.bandas(x, 58, 20, 20, '#e8dfc2', '#9a906f');
    p.texto(r[(k + POR_RODILLO - 1) % POR_RODILLO], x + 10, 40, '#5e5644', { alinear: 'centro' });
    p.texto(r[k], x + 10, 52, 'tinta', { alinear: 'centro', escala: 2 });
    p.texto(r[(k + 1) % POR_RODILLO], x + 10, 69, '#5e5644', { alinear: 'centro' });
    p.marco(x - 1, 37, 22, 42, 'metalOscuro');
  }
  p.rect(6, 50, 2, 18, 'ledRojo'); p.rect(120, 50, 2, 18, 'ledRojo');
  // Botón ABRIR
  const ap = estado.apretado === 'abrir';
  p.rect(30, 104, 68, 18, 'sombra');
  p.rect(31, 104 + (ap ? 2 : 0), 66, 14, 'cobre');
  p.texto('ABRIR', 64, 108 + (ap ? 2 : 0), 'tinta', { alinear: 'centro' });
}

export function zonas() {
  const z = [];
  for (let i = 0; i < 5; i++) {
    z.push({ id: 'a' + i, x: RX(i) - 1, y: 12, w: 22, h: 24 });
    z.push({ id: 'b' + i, x: RX(i) - 1, y: 80, w: 22, h: 22 });
  }
  z.push({ id: 'abrir', x: 28, y: 102, w: 72, h: 22 });
  return z;
}
