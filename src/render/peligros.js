// Peligros del escenario (nivel 3 en adelante): leves, visuales y nunca bloquean del todo.
// Se deciden con un hash de (semilla de la bomba, ventana de tiempo): no tocan las reglas
// y sobreviven a una recarga (mismo instante → mismo peligro).
import { cyrb128 } from '../core/rng.js';

export const VENTANA_MS = 20000;
const PROB = [0, 15, 30, 50]; // % de ventanas con peligro, según la frecuencia 0..3
export const DURACION = {
  apagon: 2500, tunel: 3200, estatica: 3500, vibracion: 3000, oscuridad: 6000,
  interferencia: 2500, alarma: 4000, escarcha: 1000, papeleo: 1000,
};
/** Peligros que dejan algo que hay que quitar a mano (escarcha, papeles). */
export const PERSISTENTES = new Set(['escarcha', 'papeleo']);

export function frecuenciaPeligro(exp, nivel) {
  if (nivel < 3) return 0;
  const f = exp?.peligro?.frecuencia || [0, 1, 2, 3];
  return f[Math.min(f.length - 1, nivel - 2)] || 0;
}

/**
 * Peligro en curso en este instante, o null.
 * @returns {{tipo:string, fase:number, ini:number, dur:number, h:number, clave:string}|null}
 */
export function peligroActivo(partida, exp, ahora) {
  if (partida.fase !== 'desarme' || partida.fin || !partida.inicioDesarme) return null;
  const tipo = exp?.peligro?.tipo;
  if (!tipo || tipo === 'ninguno' || !DURACION[tipo]) return null;
  const f = frecuenciaPeligro(exp, partida.nivel);
  if (!f) return null;
  const t = ahora - partida.inicioDesarme;
  const v = Math.floor(t / VENTANA_MS);
  if (v < 1) return null; // nunca en los primeros 20 s
  const h = cyrb128('CL|peligro|' + partida.semillaBomba + '|' + v);
  if (h[0] % 100 >= PROB[f]) return null;
  const dur = DURACION[tipo];
  const ini = v * VENTANA_MS + (h[1] % (VENTANA_MS - dur));
  if (t < ini || t >= ini + dur) return null;
  return { tipo, fase: (t - ini) / dur, ini, dur, h: h[2], clave: partida.semillaBomba + '|' + v };
}

/** Desplazamiento de cámara por vibración. */
export function sacudida(pel, ahora) {
  if (!pel || pel.tipo !== 'vibracion') return [0, 0];
  const a = pel.fase < 0.15 || pel.fase > 0.85 ? 1 : 3;
  const k = Math.floor(ahora / 45);
  return [((k * 7) % 3 - 1) * a, ((k * 5) % 3 - 1) * Math.ceil(a / 2)];
}

/** Hash entero barato para ruido visual (no afecta reglas). */
const ruido = (a, b) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b, 40503)) >>> 0;

/** Dibuja el efecto (debajo del HUD, que siempre queda visible). */
export function dibujarPeligro(p, pel, W, H, HUD, ahora, foco) {
  if (!pel) return;
  const alto = H - HUD;
  switch (pel.tipo) {
    case 'apagon': {
      // Parpadeo al cortarse y al volver; en medio, casi negro (los LED se adivinan).
      const borde = pel.fase < 0.08 || pel.fase > 0.92;
      if (borde && Math.floor(ahora / 60) % 2) return;
      p.tramado(0, HUD, W, alto, '#00000000', '#000000', 14);
      break;
    }
    case 'tunel': {
      if (pel.fase < 0.2 || pel.fase > 0.8) {
        // Luces del túnel que pasan por la ventana.
        const x = ((ahora / 3) % (W + 80)) - 40;
        p.tramado(x, HUD, 26, alto, '#00000000', '#fff2c0', 4);
        p.tramado(0, HUD, W, alto, '#00000000', '#000000', 8);
      } else p.tramado(0, HUD, W, alto, '#00000000', '#000000', 13);
      break;
    }
    case 'estatica': {
      const k = Math.floor(ahora / 50);
      for (let y = HUD; y < H; y += 2) {
        const r = ruido(y, k);
        if (r % 9 === 0) p.rect(0, y, W, 1, r % 2 ? '#ffffff30' : '#00000060');
        for (let x = r % 7; x < W; x += 5 + (r % 5)) {
          const s = ruido(x * 31 + y, k);
          if (s % 4 === 0) p.rect(x, y, 2, 2, s % 3 ? '#d8d8d0a0' : '#202020a0');
        }
      }
      break;
    }
    case 'interferencia': {
      const ctx = p.ctx, k = Math.floor(ahora / 80);
      for (let i = 0; i < 6; i++) {
        const r = ruido(i, k);
        const y = HUD + (r % alto), h = 3 + (r % 9), dx = (r % 13) - 6;
        ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
      }
      p.tramado(0, HUD, W, alto, '#00000000', '#40ffb0', 1);
      break;
    }
    case 'oscuridad': {
      // Solo se ve un círculo alrededor del último toque (o del centro).
      const ctx = p.ctx;
      const cx = foco ? foco.x : W / 2, cy = foco ? foco.y : (H + HUD) / 2;
      const r = Math.min(W, H) * 0.32;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, HUD, W, alto); ctx.arc(cx, cy, r, 0, Math.PI * 2, true); ctx.clip('evenodd');
      p.tramado(0, HUD, W, alto, '#00000000', '#000000', 15);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.rect(0, HUD, W, alto); ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2, true); ctx.clip('evenodd');
      p.tramado(0, HUD, W, alto, '#00000000', '#000000', 6);
      ctx.restore();
      break;
    }
    case 'alarma': {
      // Baliza roja giratoria: los colores cuesta distinguirlos un momento.
      const on = Math.floor(ahora / 300) % 2 === 0;
      p.tramado(0, HUD, W, alto, '#00000000', on ? '#ff1a0090' : '#30000060', on ? 6 : 4);
      break;
    }
    default: break;
  }
}

// ---------------------------------------------------------------- escarcha y papeles (persistentes)

export const CELDA = 8; // la escarcha se pinta en celdas de 8×8 dentro del módulo de 128×128

/** Celdas que tapa una escarcha nueva: una mancha que cubre ~35 % del módulo. */
export function manchaEscarcha(h) {
  const celdas = new Set();
  const cx = 2 + (h % 12), cy = 2 + ((h >>> 8) % 12), r = 4 + ((h >>> 16) % 3);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d <= r * r || (d <= (r + 2) * (r + 2) && ruido(x * 16 + y, h) % 3 === 0)) celdas.add(y * 16 + x);
    }
  }
  return celdas;
}

export function dibujarEscarcha(p, celdas, ahora) {
  for (const c of celdas) {
    const x = (c % 16) * CELDA, y = Math.floor(c / 16) * CELDA;
    p.tramado(x, y, CELDA, CELDA, '#dfefff', '#9fc4e8', 3 + (ruido(c, 7) % 5));
    if (ruido(c, Math.floor(ahora / 900)) % 11 === 0) p.pixel(x + (c % 5), y + (c % 7), '#ffffff');
  }
}

/** Hoja de papel que cae sobre la pantalla (notaría). Coordenadas de pantalla. */
export function hojaPapel(h, W, H, HUD) {
  const w = Math.floor(W * 0.55), alto = Math.floor((H - HUD) * 0.4);
  const x = Math.floor(((h % 1000) / 1000) * (W - w));
  const y = HUD + Math.floor((((h >>> 10) % 1000) / 1000) * (H - HUD - alto));
  return { x, y, w, h: alto, giro: (h >>> 20) % 2 };
}

export function dibujarHoja(p, hoja) {
  const { x, y, w, h } = hoja;
  p.rect(x + 3, y + 3, w, h, '#00000080');
  p.rect(x, y, w, h, '#e9e1c8');
  p.tramado(x, y + h - 6, w, 6, '#e9e1c8', '#c9bf9f', 6);
  for (let ly = y + 12; ly < y + h - 8; ly += 7) p.rect(x + 8, ly, w - 16 - ((ly * 13) % 30), 1, '#8a8270');
  p.circulo(x + w - 22, y + h - 22, 12, '#9c2a20', false);
  p.circulo(x + w - 22, y + h - 22, 9, '#9c2a20', false);
  p.marco(x, y, w, h, '#b0a684');
}
