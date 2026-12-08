import { ledDe } from '../comun.js';
import { bandas } from './reglas.js';

const INICIAL = { negro: 'N', cafe: 'C', rojo: 'R', naranja: 'O', amarillo: 'A', verde: 'V', azul: 'Z', morado: 'M', gris: 'G', blanco: 'B', dorado: 'D' };
export const TERM_X = [14, 42, 70, 98];

export function dibujar(estado, p, t, ctxJ = {}) {
  p.placa(ledDe(estado, t));
  // Voltaje impreso
  p.rect(10, 8, 52, 16, 'papel'); p.marco(10, 8, 52, 16, 'tinta');
  p.texto(estado.voltaje + ' V', 36, 13, 'tinta', { alinear: 'centro' });
  // Resistencias en serie
  estado.resistencias.forEach((r, i) => {
    const y = 32 + i * 20;
    p.rect(8, y + 5, 112, 2, 'plateado');
    p.rect(34, y, 60, 12, '#d8c49a');
    p.rect(34, y, 60, 2, '#ece0bf'); p.rect(34, y + 10, 60, 2, '#a8946a');
    bandas(r).forEach((c, k) => {
      const x = 40 + k * 12 + (k === 3 ? 6 : 0);
      p.rect(x, y, 5, 12, c);
      if (ctxJ.daltonico) p.texto(INICIAL[c], x + 3, y + 13, 'luz', { alinear: 'centro' });
    });
  });
  // Terminales
  for (let i = 0; i < 4; i++) {
    const x = TERM_X[i], y = 96;
    const puenteado = estado.puenteado === i;
    p.rect(x, y, 18, 24, 'sombra');
    p.circulo(x + 9, y + 9, 7, puenteado ? 'ledAmbar' : 'dorado');
    p.circulo(x + 9, y + 9, 3, 'metalOscuro');
    p.texto(estado.etiquetas[i], x + 9, y + 18, 'luz', { alinear: 'centro' });
  }
}

export function zonas() {
  return TERM_X.map((x, i) => ({ id: 't' + i, x: x - 4, y: 90, w: 26, h: 34 }));
}
