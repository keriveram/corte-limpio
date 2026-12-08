// Fondos procedurales por expediente: mesa bajo una sola luz cenital, con tramado.
import { BAYER4 } from './pintor.js';

/** Intensidad de la luz principal (0..16) con parpadeo según el expediente. */
export function intensidadLuz(t, exp) {
  const parp = exp?.luz?.parpadeo || 0;
  if (!parp) return 16;
  // Parpadeo determinista a partir del tiempo (no afecta reglas).
  const ciclo = Math.floor(t / 90);
  const h = (ciclo * 2654435761) >>> 0;
  const cae = (h % 100) < parp * 2;
  return cae ? 9 : 16;
}

export function dibujarFondo(p, W, H, t, exp) {
  const luz = intensidadLuz(t, exp);
  p.rect(0, 0, W, H, 'fondo');
  // Mesa: tablones
  const ym = Math.floor(H * 0.12);
  p.rect(0, ym, W, H - ym, 'mesa');
  for (let y = ym; y < H; y += 22) p.rect(0, y, W, 1, 'mesaOscura');
  for (let y = ym; y < H; y += 22) {
    const off = ((y * 37) % 90);
    for (let x = off; x < W; x += 90) p.rect(x, y, 1, 22, 'mesaOscura');
  }
  // Pozo de luz cenital: anillos tramados hacia la oscuridad.
  const cx = W / 2, cy = H / 2;
  const R = Math.max(W, H) * 0.62;
  const anillos = 5;
  for (let i = anillos; i >= 1; i--) {
    const r = (R * i) / anillos;
    const nivel = Math.min(16, Math.max(0, Math.round(((i - 1) * 16) / anillos) + (16 - luz)));
    if (nivel <= 0) continue;
    // Oscurecer fuera del anillo r: banda entre r y R.
    oscurecerFuera(p, cx, cy, r, nivel, W, H);
  }
}

function oscurecerFuera(p, cx, cy, r, nivel, W, H) {
  // Por filas: se tramará con negro todo lo que esté fuera del círculo de radio r.
  const ctx = p.ctx;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.ellipse(cx, cy, r * 1.15, r * 0.85, 0, 0, Math.PI * 2, true);
  ctx.clip('evenodd');
  p.tramado(0, 0, W, H, '#00000000', '#000000', Math.min(16, Math.floor(nivel / 2) + 2));
  ctx.restore();
}

export { BAYER4 };
