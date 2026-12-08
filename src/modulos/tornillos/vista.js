import { POSICIONES } from './reglas.js';
import { dibujarCandado } from '../../render/dibujos.js';

function cabeza(p, c, x, y, girado) {
  p.circulo(x, y, 8, 'sombra');
  p.circulo(x, y, 7, 'plateado');
  p.circulo(x - 1, y - 1, 5, '#c4c5c0');
  const k = 'sombra';
  switch (c) {
    case 'ranura': if (girado) p.linea(x - 4, y - 4, x + 4, y + 4, k, 2); else p.rect(x - 5, y - 1, 11, 2, k); break;
    case 'cruz': p.rect(x - 4, y - 1, 9, 2, k); p.rect(x - 1, y - 4, 2, 9, k); break;
    case 'estrella': p.poligono([[x, y - 5], [x + 2, y - 1], [x + 5, y - 1], [x + 2, y + 1], [x + 3, y + 5], [x, y + 2], [x - 3, y + 5], [x - 2, y + 1], [x - 5, y - 1], [x - 2, y - 1]], k); break;
    case 'hexagono': p.poligono([[x, y - 4], [x + 4, y - 2], [x + 4, y + 2], [x, y + 4], [x - 4, y + 2], [x - 4, y - 2]], k); break;
    case 'cuadrado': p.rect(x - 3, y - 3, 7, 7, k); break;
    default: break;
  }
}

export function dibujar(estado, p, t, ctxJ = {}) {
  // Tapa: placa gruesa con bisel y la calcomanía de verificación.
  p.rect(0, 0, 128, 128, 'sombra');
  p.rect(2, 2, 124, 124, 'metalClaro');
  p.tramado(2, 2, 124, 124, 'metalClaro', 'metal', 6);
  p.marco(6, 6, 116, 116, 'metalOscuro');
  if (ctxJ.codigoVerif) {
    p.rect(30, 40, 68, 30, 'papel'); p.marco(30, 40, 68, 30, 'tinta');
    p.texto('VERIF.', 64, 44, 'tinta', { alinear: 'centro' });
    p.texto(ctxJ.codigoVerif, 64, 56, 'rojo', { alinear: 'centro' });
  }
  p.texto(estado.etiqueta || 'TAPA', 64, 84, 'metalOscuro', { alinear: 'centro' });
  estado.tornillos.forEach((tor, i) => {
    const [x, y] = POSICIONES[tor.pos];
    if (tor.fuera) {
      p.circulo(x, y, 5, 'sombra'); p.circulo(x, y, 3, '#000000');
      return;
    }
    const anim = tor.sacadoEn && t - tor.sacadoEn < 400;
    cabeza(p, tor.cabeza, x, y, anim && Math.floor(t / 60) % 2 === 0);
  });
  if (ctxJ.bloqueada) {
    p.rect(36, 96, 56, 14, 'ledRojo');
    p.texto('SELLADA', 64, 99, 'blanco', { alinear: 'centro' });
    dibujarCandado(p, 56, 20);
  }
}

export function zonas(estado) {
  return estado.tornillos.map((tor, i) => {
    const [x, y] = POSICIONES[tor.pos];
    return { id: 's' + i, x: x - 11, y: y - 11, w: 22, h: 22 };
  });
}
