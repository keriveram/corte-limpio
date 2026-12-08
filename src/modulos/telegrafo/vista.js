import { ledDe } from '../comun.js';
import { luzEncendida, textoFrec, N_FREC } from './reglas.js';

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t));
  // Lámpara
  const on = !estado.resuelto && luzEncendida(estado.palabra, t - (estado.fase0 || 0));
  p.rect(14, 10, 40, 40, 'sombra');
  p.circulo(34, 30, 15, 'metalOscuro');
  p.circulo(34, 30, 12, on ? 'ledAmbar' : '#3a2a14');
  if (on) { p.circulo(34, 30, 7, '#ffe3a0'); p.rect(29, 24, 3, 2, 'blanco'); }
  p.marco(14, 10, 40, 40, 'metalClaro');
  // Llave de telégrafo decorativa
  p.rect(66, 34, 48, 6, 'metalOscuro'); p.rect(70, 28, 36, 6, 'cobre'); p.circulo(104, 27, 5, 'negro'); p.rect(80, 40, 6, 6, 'metalClaro');
  // Dial
  p.rect(10, 58, 108, 22, 'pantalla');
  p.texto(textoFrec(estado.frec) + ' MHZ', 64, 62, 'pantallaTexto', { alinear: 'centro' });
  for (let i = 0; i < N_FREC; i++) p.rect(15 + i * 5, i % 5 === 0 ? 72 : 74, 1, i % 5 === 0 ? 6 : 4, 'pantallaTenue');
  p.rect(15 + estado.frec * 5 - 1, 70, 3, 9, 'ledRojo');
  // Botones
  const boton = (x, w, txt, apretado) => {
    p.rect(x, 88, w, 26, 'sombra');
    p.rect(x + 1, 88 + (apretado ? 2 : 0), w - 2, 22, 'plasticoClaro');
    p.rect(x + 1, 88 + (apretado ? 2 : 0), w - 2, 2, 'metalClaro');
    p.texto(txt, x + w / 2, 96 + (apretado ? 2 : 0), 'luz', { alinear: 'centro' });
  };
  boton(10, 26, '<', estado.apretado === 'izq');
  boton(40, 26, '>', estado.apretado === 'der');
  boton(72, 46, 'TX', estado.apretado === 'tx');
}

export function zonas() {
  return [
    { id: 'izq', x: 8, y: 84, w: 30, h: 34 },
    { id: 'der', x: 38, y: 84, w: 30, h: 34 },
    { id: 'tx', x: 70, y: 84, w: 50, h: 34 },
  ];
}
