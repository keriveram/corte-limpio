// "Pintor": primitivas de pixel art sobre un contexto 2D de baja resolución.
// Todo en enteros. Tramado ordenado Bayer 4×4 en vez de degradados suaves.
import { color } from './paleta.js';
import { dibujarTexto, anchoTexto, RENGLON } from './pixelfont.js';
import { FORMAS_GLIFOS } from '../modulos/glifos/formas.js';

export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const cachePatrones = new Map();

function crearLienzo(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

export class Pintor {
  /** @param {CanvasRenderingContext2D} ctx */
  constructor(ctx) {
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.t = 0;
    this.daltonico = false;
  }

  rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = color(c);
    this.ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  pixel(x, y, c) { this.rect(x, y, 1, 1, c); }

  marco(x, y, w, h, c, g = 1) {
    this.rect(x, y, w, g, c); this.rect(x, y + h - g, w, g, c);
    this.rect(x, y, g, h, c); this.rect(x + w - g, y, g, h, c);
  }

  /** Relleno tramado: nivel 0 = todo c1, 16 = todo c2. */
  tramado(x, y, w, h, c1, c2, nivel) {
    if (nivel <= 0) return this.rect(x, y, w, h, c1);
    if (nivel >= 16) return this.rect(x, y, w, h, c2);
    const clave = color(c1) + color(c2) + nivel;
    let pat = cachePatrones.get(clave);
    if (!pat) {
      const lc = crearLienzo(4, 4);
      const g = lc.getContext('2d');
      for (let i = 0; i < 16; i++) {
        g.fillStyle = BAYER4[i] < nivel ? color(c2) : color(c1);
        g.fillRect(i % 4, (i / 4) | 0, 1, 1);
      }
      pat = this.ctx.createPattern(lc, 'repeat');
      cachePatrones.set(clave, pat);
    }
    this.ctx.fillStyle = pat;
    this.ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  /** Degradado vertical escalonado con tramado entre bandas. */
  bandas(x, y, w, h, c1, c2) {
    const pasos = 5;
    for (let i = 0; i < pasos; i++) {
      const y0 = y + Math.floor((h * i) / pasos), y1 = y + Math.floor((h * (i + 1)) / pasos);
      this.tramado(x, y0, w, y1 - y0, c1, c2, Math.floor((16 * i) / (pasos - 1)));
    }
  }

  /** Línea Bresenham con grosor cuadrado. */
  linea(x0, y0, x1, y1, c, g = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    this.ctx.fillStyle = color(c);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const o = Math.floor((g - 1) / 2);
    for (;;) {
      this.ctx.fillRect(x0 - o, y0 - o, g, g);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  polilinea(puntos, c, g = 1) {
    for (let i = 1; i < puntos.length; i++) this.linea(puntos[i - 1][0], puntos[i - 1][1], puntos[i][0], puntos[i][1], c, g);
  }

  /** Círculo de punto medio (relleno o contorno). */
  circulo(cx, cy, r, c, relleno = true) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    this.ctx.fillStyle = color(c);
    let x = r, y = 0, err = 1 - r;
    while (x >= y) {
      if (relleno) {
        this.ctx.fillRect(cx - x, cy + y, 2 * x + 1, 1); this.ctx.fillRect(cx - x, cy - y, 2 * x + 1, 1);
        this.ctx.fillRect(cx - y, cy + x, 2 * y + 1, 1); this.ctx.fillRect(cx - y, cy - x, 2 * y + 1, 1);
      } else {
        for (const [a, b] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) this.ctx.fillRect(cx + a, cy + b, 1, 1);
      }
      y++;
      if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
    }
  }

  /** Polígono relleno (relleno por barrido, enteros). */
  poligono(puntos, c) {
    this.ctx.fillStyle = color(c);
    let minY = Infinity, maxY = -Infinity;
    for (const p of puntos) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      const xs = [];
      for (let i = 0; i < puntos.length; i++) {
        const [ax, ay] = puntos[i], [bx, by] = puntos[(i + 1) % puntos.length];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.ctx.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]) + 1, 1);
    }
  }

  texto(str, x, y, c, opciones = {}) {
    const { alinear = 'izq', escala = 1, espacio = 1 } = opciones;
    const s = String(str).toUpperCase();
    let x0 = x;
    const w = anchoTexto(s, escala, espacio);
    if (alinear === 'centro') x0 = x - Math.floor(w / 2);
    else if (alinear === 'der') x0 = x - w;
    dibujarTexto(this.ctx, s, Math.round(x0), Math.round(y), color(c), escala, espacio);
    return w;
  }

  anchoTexto(str, escala = 1) { return anchoTexto(String(str), escala); }
  get renglon() { return RENGLON; }

  /** Tornillo pequeño decorativo. */
  tornillito(x, y) {
    this.rect(x, y, 3, 3, 'metalOscuro');
    this.pixel(x + 1, y + 1, 'metalClaro');
  }

  /** LED de estado de un módulo: 'apagado' | 'error' | 'resuelto'. */
  led(x, y, estado, parpadeo = false) {
    this.rect(x - 1, y - 1, 9, 9, 'sombra');
    const c = estado === 'resuelto' ? 'ledVerde' : estado === 'error' && !parpadeo ? 'ledRojo' : 'ledApagado';
    this.circulo(x + 3, y + 3, 3, c);
    if (c !== 'ledApagado') this.pixel(x + 2, y + 2, 'blanco');
  }

  /** Placa base de un módulo de 128×128 con borde biselado, tornillos y LED. */
  placa(estadoLed, opciones = {}) {
    const { tono = 'metal' } = opciones;
    this.rect(0, 0, 128, 128, 'sombra');
    this.rect(2, 2, 124, 124, tono);
    this.tramado(2, 2, 124, 3, tono, 'metalClaro', 8);
    this.tramado(2, 120, 124, 6, tono, 'metalOscuro', 10);
    this.rect(2, 2, 1, 124, 'metalClaro');
    this.rect(125, 2, 1, 124, 'metalOscuro');
    this.tornillito(4, 4); this.tornillito(4, 121); this.tornillito(121, 121);
    this.led(116, 4, estadoLed, false);
  }

  /** Dibuja un glifo inventado dentro de un cuadro de tam×tam. */
  glifo(id, x, y, tam, c, grosor = 1) {
    const forma = FORMAS_GLIFOS[id];
    if (!forma) return;
    const k = tam / 12;
    for (const tr of forma) {
      if (tr.c) {
        this.circulo(x + tr.c[0] * k, y + tr.c[1] * k, Math.max(1, tr.r * k), c, false);
        if (grosor > 1) this.circulo(x + tr.c[0] * k, y + tr.c[1] * k, Math.max(1, tr.r * k - 1), c, false);
      } else if (tr.p) {
        const ps = tr.p.map(([a, b]) => [x + a * k, y + b * k]);
        if (ps.length === 1) this.rect(Math.round(ps[0][0]) - 1, Math.round(ps[0][1]) - 1, 2 + grosor - 1, 2 + grosor - 1, c);
        else this.polilinea(ps, c, grosor);
      }
    }
  }
}

export { crearLienzo };
