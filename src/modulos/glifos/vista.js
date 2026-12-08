import { ledDe } from '../comun.js';

const POS = [[14, 18], [66, 18], [14, 70], [66, 70]];

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t));
  for (let i = 0; i < 4; i++) {
    const [x, y] = POS[i];
    const abajo = estado.presionadas[i];
    const d = abajo ? 2 : 0;
    p.rect(x, y, 48, 46, 'sombra');
    p.rect(x + 1, y + 1 + d, 46, 42, abajo ? 'papel' : '#ddd5bb');
    p.tramado(x + 1, y + 36 + d, 46, 7, '#ddd5bb', '#a59d84', 8);
    p.rect(x + 1, y + 43, 46, 2, 'metalOscuro');
    p.glifo(estado.glifos[i], x + 10, y + 5 + d, 28, 'tinta', 2);
    // Lucecita de la tecla
    p.rect(x + 20, y - 4, 8, 3, abajo ? 'ledVerde' : 'ledApagado');
  }
}

export function zonas() {
  return POS.map(([x, y], i) => ({ id: 'k' + i, x, y, w: 48, h: 46 }));
}
