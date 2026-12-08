import { ledDe } from '../comun.js';

const BX = [10, 58], BY = [44, 68, 92];
export const posBoton = (i) => ({ x: BX[i % 2], y: BY[Math.floor(i / 2)], w: 46, h: 20 });

export function dibujar(estado, p, t, ctxJ = {}) {
  p.placa(ledDe(estado, t));
  const et = estado.etapas[Math.min(estado.etapa, estado.etapas.length - 1)];
  // Pantalla
  p.rect(10, 14, 94, 24, 'sombra');
  p.rect(12, 16, 90, 20, 'pantalla');
  if (!estado.resuelto) p.texto(et.pantalla, 57, 22, 'pantallaTexto', { alinear: 'centro' });
  if (ctxJ.estatica) for (let i = 0; i < 18; i++) p.pixel(12 + ((t / 7 + i * 37) % 90), 16 + ((i * 13 + t / 11) % 20), 'pantallaTenue');
  // Botones
  for (let i = 0; i < 6; i++) {
    const b = posBoton(i);
    const abajo = estado.hundido === i && t - estado.hundidoEn < 150;
    p.rect(b.x, b.y, b.w, b.h, 'sombra');
    p.rect(b.x + 1, b.y + 1 + (abajo ? 1 : 0), b.w - 2, b.h - 3, 'plasticoClaro');
    p.rect(b.x + 1, b.y + b.h - 2, b.w - 2, 1, 'metalOscuro');
    if (!estado.resuelto) p.texto(et.botones[i], b.x + b.w / 2, b.y + 6 + (abajo ? 1 : 0), 'luz', { alinear: 'centro' });
  }
  // Etapas: lucecitas a la derecha
  for (let i = 0; i < estado.etapas.length; i++) {
    const y = 110 - i * 14;
    p.rect(110, y, 10, 10, 'sombra');
    p.rect(111, y + 1, 8, 8, i < estado.etapa ? 'ledVerde' : 'ledApagado');
  }
}

export function zonas(estado) {
  return [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'b' + i, ...posBoton(i) }));
}
