import { ledDe } from '../comun.js';

export function yCable(i, n) { return 64 - n * 8 + 8 + i * 16 + 4; }

export function dibujar(estado, p, t, ctxJ = {}) {
  p.placa(ledDe(estado, t));
  const n = estado.cables.length;
  // Regletas de bornes
  p.rect(10, 14, 12, 104, 'plasticoClaro'); p.rect(106, 14, 12, 104, 'plasticoClaro');
  p.tramado(10, 14, 12, 104, 'plasticoClaro', 'plastico', 6);
  p.tramado(106, 14, 12, 104, 'plasticoClaro', 'plastico', 6);
  for (let i = 0; i < 6; i++) {
    const y = 64 - 6 * 8 + 8 + i * 16 + 4;
    p.rect(13, y - 2, 6, 6, 'metalOscuro'); p.pixel(15, y, 'metalClaro');
    p.rect(109, y - 2, 6, 6, 'metalOscuro'); p.pixel(111, y, 'metalClaro');
  }
  for (let i = 0; i < n; i++) {
    const c = estado.cables[i];
    const y = yCable(i, n);
    const cortado = estado.cortados[i];
    const tramo = (x0, x1, caida) => {
      for (let x = x0; x <= x1; x++) {
        const dy = caida ? Math.floor(((x - x0) * caida) / Math.max(1, x1 - x0)) : 0;
        p.rect(x, y - 2 + dy, 1, 5, c.color);
        p.pixel(x, y - 2 + dy, 'luz');
        p.rect(x, y + 2 + dy, 1, 1, 'sombra');
        if (c.franja && (x % 8) < 3) p.rect(x, y - 1 + dy, 1, 3, c.franja);
      }
    };
    p.rect(20, y + 4, 88, 1, 'metalOscuro'); // sombra en la placa
    if (!cortado) tramo(20, 108, 0);
    else {
      tramo(20, 56, 0); tramo(72, 108, 0);
      p.rect(57, y - 1, 2, 5, 'cobre'); p.rect(70, y - 1, 2, 5, 'cobre');
    }
    if (ctxJ.daltonico) {
      p.rect(24, y - 4, 9, 9, 'sombra');
      p.texto(letraColor(c.color), 26, y - 3, 'blanco');
      if (c.franja) { p.rect(34, y - 4, 9, 9, 'sombra'); p.texto(letraColor(c.franja), 36, y - 3, 'amarillo'); }
    }
  }
  dibujarAlicate(estado, p, t);
}

/** Alicate que se cierra sobre el cable recién cortado (350 ms). */
function alicate(p, y, f) {
  const a = Math.round(6 * (1 - f)); // apertura de las puntas
  p.poligono([[64, y - 1 - a], [80, y - 10 - a], [104, y - 18], [100, y - 22], [76, y - 14 - a], [62, y - 3 - a]], 'metalOscuro');
  p.poligono([[64, y + 1 + a], [80, y + 10 + a], [104, y + 18], [100, y + 22], [76, y + 14 + a], [62, y + 3 + a]], 'metalOscuro');
  p.rect(96, y - 26, 18, 8, 'rojo'); p.rect(96, y + 18, 18, 8, 'rojo');
  p.circulo(80, y, 3, 'metalClaro');
}

export function dibujarAlicate(estado, p, t) {
  const c = estado.corte;
  if (!c || t - c.en > 350 || t < c.en) return;
  alicate(p, yCable(c.i, estado.cables.length), (t - c.en) / 350);
}

const LETRAS = { rojo: 'R', azul: 'Z', amarillo: 'A', blanco: 'B', negro: 'N', verde: 'V' };
export const letraColor = (c) => LETRAS[c] || '?';

export function zonas(estado) {
  const n = estado.cables.length;
  return estado.cables.map((_, i) => ({ id: 'c' + i, x: 20, y: yCable(i, n) - 7, w: 88, h: 15 }));
}
