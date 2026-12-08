import { ledDe } from '../comun.js';
import { ACTIVA_MS } from './reglas.js';

export function dibujar(estado, p, t) {
  p.placa(ledDe(estado, t), { tono: 'metalOscuro' });
  const activa = estado.activaHasta > 0;
  // Manómetro
  p.circulo(40, 46, 26, 'sombra'); p.circulo(40, 46, 24, 'papel');
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.75 + (i * 1.5) / 8);
    p.linea(40 + Math.cos(a) * 18, 46 + Math.sin(a) * 18, 40 + Math.cos(a) * 22, 46 + Math.sin(a) * 22, 'tinta');
  }
  const frac = activa ? Math.max(0, Math.min(1, 1 - (estado.activaHasta - t) / ACTIVA_MS)) : 0.05;
  const a = Math.PI * (0.75 + 1.5 * frac);
  p.linea(40, 46, 40 + Math.cos(a) * 20, 46 + Math.sin(a) * 20, frac > 0.75 ? 'rojo' : 'tinta', 2);
  p.circulo(40, 46, 3, 'tinta');
  // Pantalla del código
  p.rect(74, 26, 44, 30, 'sombra'); p.rect(76, 28, 40, 26, 'pantalla');
  if (activa) p.texto(estado.codigo, 96, 34, 'pantallaTexto', { alinear: 'centro', escala: 2 });
  else p.texto('--', 96, 36, 'pantallaTenue', { alinear: 'centro' });
  // Segundos restantes
  if (activa) p.texto(String(Math.max(0, Math.ceil((estado.activaHasta - t) / 1000))).padStart(2, '0'), 96, 62, frac > 0.75 ? 'ledRojo' : 'ledAmbar', { alinear: 'centro' });
  // Botones SÍ / NO
  for (const [id, x, txt] of [['si', 12, 'SÍ'], ['no', 68, 'NO']]) {
    const abajo = estado.hundido === id && t - estado.hundidoEn < 150;
    p.rect(x, 84, 48, 32, 'sombra');
    p.rect(x + 1, 85 + (abajo ? 2 : 0), 46, 27, id === 'si' ? '#3d5a2a' : '#5a2a22');
    p.texto(txt, x + 24, 93 + (abajo ? 2 : 0), 'luz', { alinear: 'centro', escala: 2 });
  }
}

export function zonas() {
  return [{ id: 'si', x: 12, y: 84, w: 48, h: 32 }, { id: 'no', x: 68, y: 84, w: 48, h: 32 }];
}
