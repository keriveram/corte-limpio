import { ledDe } from '../comun.js';

export const posBoton = (i) => ({ x: 10 + i * 24, y: 82, w: 22, h: 30 });

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t));
  const e = estado.etapas[estado.etapa];
  // Pantalla grande
  p.rect(14, 14, 80, 58, 'sombra');
  p.rect(16, 16, 76, 54, 'pantalla');
  if (!estado.resuelto) p.texto(String(e.pantalla), 54, 22, 'pantallaTexto', { alinear: 'centro', escala: 6 });
  // Botones numerados
  for (let i = 0; i < 4; i++) {
    const b = posBoton(i);
    const abajo = estado.hundido === i && t - estado.hundidoEn < 150;
    p.rect(b.x, b.y, b.w, b.h, 'sombra');
    p.rect(b.x + 1, b.y + 1 + (abajo ? 2 : 0), b.w - 2, b.h - 4, '#c9c0a4');
    p.rect(b.x + 1, b.y + b.h - 3, b.w - 2, 2, '#7d765f');
    if (!estado.resuelto) p.texto(String(e.etiquetas[i]), b.x + 11, b.y + 9 + (abajo ? 2 : 0), 'tinta', { alinear: 'centro', escala: 2 });
  }
  // Etapas
  for (let i = 0; i < 5; i++) {
    const y = 102 - i * 18;
    p.rect(104, y, 14, 12, 'sombra');
    p.rect(105, y + 1, 12, 10, i < estado.etapa || estado.resuelto ? 'ledVerde' : 'ledApagado');
  }
}

export function zonas() {
  return [0, 1, 2, 3].map((i) => ({ id: 'p' + i, ...posBoton(i) }));
}
