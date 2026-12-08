import { ledDe } from '../comun.js';
import { UMBRAL_MANTENER_MS } from './reglas.js';

const OSCURO = { rojo: '#7a1f1a', azul: '#1f3b70', amarillo: '#8c7222', blanco: '#8e8a7f', negro: '#0b0b0a' };
const TEXTO = { rojo: 'blanco', azul: 'blanco', amarillo: 'negro', blanco: 'negro', negro: 'blanco' };

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t));
  const hundido = estado.presionadoDesde > 0;
  const mantenido = hundido && t - estado.presionadoDesde >= UMBRAL_MANTENER_MS;
  // Base del botón
  p.circulo(54, 66, 40, 'sombra');
  p.circulo(54, 64, 38, 'metalOscuro');
  const dy = hundido ? 3 : 0;
  p.circulo(54, 62 + dy, 34, OSCURO[estado.color]);
  p.circulo(54, 60 + dy, 32, estado.color);
  p.tramado(30, 34 + dy, 24, 10, estado.color, 'luz', 3);
  const txt = TEXTO[estado.color];
  p.texto(estado.palabra, 54, 57 + dy, txt, { alinear: 'centro', escala: estado.palabra.length > 5 ? 1 : 2 });
  // Tira de luz a la derecha
  p.rect(104, 20, 14, 92, 'sombra');
  p.rect(106, 22, 10, 88, mantenido ? estado.colorTira : 'plastico');
  if (mantenido) { p.tramado(106, 22, 10, 88, estado.colorTira, 'luz', 4); p.rect(108, 24, 2, 84, 'luz'); }
  else p.tramado(106, 22, 10, 88, 'plastico', 'sombra', 6);
}

export function zonas() {
  return [{ id: 'boton', x: 18, y: 24, w: 74, h: 76 }];
}
