// Postproceso barato sobre el lienzo de baja resolución: líneas de barrido, viñeta tramada, grano
// y una aberración cromática leve. Todo se apaga con "efectos visuales" en Ajustes.
import { crearLienzo } from './pintor.js';
import { BAYER4 } from './pintor.js';

const cache = { clave: '', vineta: null, barrido: null };

function capas(W, H) {
  const clave = W + 'x' + H;
  if (cache.clave === clave) return cache;
  // Viñeta: esquinas oscurecidas con tramado Bayer (sin degradados suaves).
  const v = crearLienzo(W, H);
  const g = v.getContext('2d');
  const img = g.createImageData(W, H);
  const cx = W / 2, cy = H / 2, rmax = Math.hypot(cx, cy);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - cx) * 0.9, (y - cy) * 1.05) / rmax; // 0 centro, ~1 esquina
      const nivel = Math.max(0, Math.floor((d - 0.62) * 34)); // 0..12
      if (nivel > BAYER4[(y % 4) * 4 + (x % 4)]) img.data[(y * W + x) * 4 + 3] = 150;
    }
  }
  g.putImageData(img, 0, 0);
  // Líneas de barrido: una fila sí, una no, muy tenue.
  const b = crearLienzo(W, H);
  const gb = b.getContext('2d');
  gb.fillStyle = 'rgba(0,0,0,0.16)';
  for (let y = 1; y < H; y += 2) gb.fillRect(0, y, W, 1);
  Object.assign(cache, { clave, vineta: v, barrido: b });
  return cache;
}

const ruido = (a, b) => (Math.imul(a ^ 0x85ebca6b, 2654435761) ^ Math.imul(b, 0xc2b2ae35)) >>> 0;

/** @param {CanvasRenderingContext2D} ctx */
export function postprocesar(ctx, W, H, t, opciones = {}) {
  const c = capas(W, H);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Aberración cromática: una copia corrida 1 px, sumada muy suave.
  ctx.globalAlpha = 0.1;
  ctx.globalCompositeOperation = 'lighten';
  ctx.drawImage(ctx.canvas, 1, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.drawImage(c.barrido, 0, 0);
  ctx.drawImage(c.vineta, 0, 0);
  // Grano animado (12 cuadros por segundo).
  const k = Math.floor(t / 83);
  const n = Math.floor((W * H) / 220);
  for (let i = 0; i < n; i++) {
    const r = ruido(i, k);
    ctx.fillStyle = r & 1 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(r % W, (r >>> 12) % H, 1, 1);
  }
  // Bajón de la luz principal (parpadeo del expediente) sobre todo, no solo sobre la mesa.
  if (opciones.bajonLuz) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
