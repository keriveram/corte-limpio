import { ledDe } from '../comun.js';
import { t as tx } from '../../i18n/i18n.js';

export function geomOpciones(n) {
  if (n <= 4) return Array.from({ length: n }, (_, i) => ({ x: 8, y: 46 + i * 19, w: 112, h: 17 }));
  return Array.from({ length: n }, (_, i) => ({ x: 8 + (i % 2) * 57, y: 46 + Math.floor(i / 2) * 24, w: 55, h: 21 }));
}

export function textoOpcion(q, o) {
  return q.traducir ? tx(q.traducir + o) : o;
}

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t), { tono: 'metalOscuro' });
  // Núcleo palpitante
  const pulso = Math.floor(t / 300) % 2;
  p.rect(8, 8, 30, 30, 'sombra');
  p.circulo(23, 23, 12, pulso ? 'ledRojo' : '#7a1f1a');
  p.circulo(23, 23, 6, pulso ? '#ffb090' : 'ledRojo');
  const q = estado.preguntas[estado.actual];
  p.rect(44, 10, 66, 28, 'sombra'); p.rect(46, 12, 62, 24, 'pantalla');
  if (!q || estado.resuelto) { p.texto('OK', 77, 19, 'pantallaTexto', { alinear: 'centro', escala: 2 }); return; }
  p.texto(q.codigo, 77, 17, 'pantallaTexto', { alinear: 'centro', escala: 2 });
  for (let i = 0; i < estado.preguntas.length; i++) p.rect(112, 12 + i * 7, 6, 5, i < estado.actual ? 'ledVerde' : 'ledApagado');
  geomOpciones(q.opciones.length).forEach((g, i) => {
    const abajo = estado.hundido === i && t - estado.hundidoEn < 150;
    p.rect(g.x, g.y, g.w, g.h, 'sombra');
    p.rect(g.x + 1, g.y + 1 + (abajo ? 1 : 0), g.w - 2, g.h - 3, 'plasticoClaro');
    p.texto(textoOpcion(q, q.opciones[i]), g.x + g.w / 2, g.y + Math.floor((g.h - 7) / 2) + (abajo ? 1 : 0), 'luz', { alinear: 'centro' });
  });
}

export function zonas(estado) {
  const q = estado.preguntas[estado.actual];
  if (!q) return [];
  return geomOpciones(q.opciones.length).map((g, i) => ({ id: 'o' + i, ...g }));
}
