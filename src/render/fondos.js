// Fondos procedurales por expediente: pared, superficie de la mesa, un objeto del lugar y una sola
// luz cenital con tramado. La capa fija se pinta una vez en un lienzo aparte; lo animado, cada cuadro.
import { BAYER4, Pintor, crearLienzo } from './pintor.js';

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

const ruido = (a, b) => (Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b, 40503)) >>> 0;

// ---------------------------------------------------------------- capas fijas por escenario

const PAREDES = {
  discoteca(p, W, ym) {
    // Azulejos sucios con juntas oscuras y manchas
    p.rect(0, 0, W, ym, '#2c3a30');
    for (let y = 0; y < ym; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < W; x += 10) {
      p.rect(x, y, 9, 9, ruido(x, y) % 7 === 0 ? '#344a3a' : '#3a5040');
      if (ruido(x, y) % 5 === 0) p.tramado(x, y + 4, 9, 5, '#3a5040', '#1d2620', 6);
    }
    for (let y = 9; y < ym; y += 10) p.rect(0, y, W, 1, '#1b231d');
  },
  frigorifico(p, W, ym) {
    p.rect(0, 0, W, ym, '#3c4a58');
    for (let x = 0; x < W; x += 8) { p.rect(x, 0, 2, ym, '#56687a'); p.rect(x + 2, 0, 1, ym, '#2a343f'); }
    // Ventilador
    const fx = W - 40, fy = Math.max(10, ym / 2);
    p.circulo(fx, fy, 14, '#2a343f'); p.circulo(fx, fy, 12, '#1b232b', false); p.circulo(fx, fy, 2, '#8aa0b4');
  },
  vagon(p, W, ym) {
    p.rect(0, 0, W, ym, '#3a2618');
    p.rect(12, 4, W - 24, Math.max(6, ym - 10), '#06080d'); // ventana negra
    p.marco(12, 4, W - 24, Math.max(6, ym - 10), '#6a5034', 2);
    p.rect(W / 2 - 1, 4, 2, Math.max(6, ym - 10), '#6a5034');
  },
  notaria(p, W, ym) {
    p.rect(0, 0, W, ym, '#4a3a2a');
    for (let x = 0; x < W; x += 36) p.rect(x, 0, 1, ym, '#2e241a'); // boiserie
    p.rect(0, ym - 3, W, 3, '#2e241a');
  },
  laboratorio(p, W, ym) {
    p.rect(0, 0, W, ym, '#4a5450');
    for (let y = 3; y < ym; y += 6) for (let x = 3; x < W; x += 6) p.pixel(x, y, '#2f3633'); // tablero perforado
    p.rect(20, 3, 70, Math.max(5, ym - 8), '#c9d2ce'); // pizarra
    p.texto('V=IR', 26, 6, '#3a5a8c');
  },
  paramo(p, W, ym) {
    p.rect(0, 0, W, ym, '#3b2d22');
    for (let y = 0; y < ym; y += 7) p.rect(0, y, W, 1, '#24190f'); // tablas
    const vx = W - 70; p.rect(vx, 3, 50, Math.max(6, ym - 8), '#1a2230'); p.marco(vx, 3, 50, Math.max(6, ym - 8), '#5a4632', 2);
  },
  barco(p, W, ym) {
    p.rect(0, 0, W, ym, '#3a3634');
    for (const y of [4, Math.max(10, ym - 10)]) { p.rect(0, y, W, 5, '#5a4e46'); p.rect(0, y, W, 1, '#7a6c60'); for (let x = 20; x < W; x += 50) p.rect(x, y - 1, 4, 7, '#2a2624'); }
  },
  boveda(p, W, ym) {
    p.rect(0, 0, W, ym, '#5a5650');
    for (let y = 2; y < ym - 2; y += 12) for (let x = 2; x < W; x += 20) {
      p.rect(x, y, 18, 10, '#8a857c'); p.marco(x, y, 18, 10, '#3a3732'); p.rect(x + 13, y + 4, 2, 2, '#2a2824');
    }
  },
  observatorio(p, W, ym) {
    p.rect(0, 0, W, ym, '#0b0d18');
    p.rect(W / 2 - 40, 0, 80, ym, '#05060d'); // rendija de la cúpula
    for (let i = 0; i < 40; i++) { const r = ruido(i, 3); p.pixel(W / 2 - 38 + (r % 76), r % Math.max(1, ym), '#c8c8e0'); }
  },
};

const MESAS = {
  discoteca(p, W, H, ym) { // mesón de baldosa
    p.rect(0, ym, W, H - ym, '#1f2a24');
    for (let y = ym; y < H; y += 16) p.rect(0, y, W, 1, '#121a15');
    for (let y = ym; y < H; y += 16) for (let x = ((y - ym) / 16) % 2 ? 8 : 0; x < W; x += 16) p.rect(x, y, 1, 16, '#121a15');
  },
  frigorifico(p, W, H, ym) { // lámina diamantada
    p.rect(0, ym, W, H - ym, '#4a5662');
    for (let y = ym; y < H; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < W; x += 8) { p.rect(x, y, 3, 1, '#6c7a88'); p.pixel(x + 1, y + 1, '#2e3842'); }
  },
  notaria(p, W, H, ym) { // escritorio de madera con veta
    p.rect(0, ym, W, H - ym, '#5a3a22');
    for (let y = ym; y < H; y += 3) if (ruido(y, 9) % 3 === 0) p.rect(ruido(y, 1) % W, y, 30 + (ruido(y, 2) % 120), 1, '#4a2e1a');
    // Papeles y un sello en las esquinas
    p.rect(6, H - 60, 50, 64, '#d9d0b4'); p.rect(10, H - 56, 50, 64, '#e6dec4');
    for (let y = H - 48; y < H; y += 6) p.rect(16, y, 34, 1, '#8a8270');
    p.rect(W - 30, ym + 14, 14, 10, '#2a1a10'); p.rect(W - 34, ym + 24, 22, 6, '#6a1a14');
  },
  barco(p, W, H, ym) { // chapa con remaches
    p.rect(0, ym, W, H - ym, '#3e3a36');
    for (let y = ym; y < H; y += 40) { p.rect(0, y, W, 1, '#24211f'); for (let x = 6; x < W; x += 14) p.pixel(x, y + 3, '#6a625a'); }
  },
  boveda(p, W, H, ym) { // concreto
    p.rect(0, ym, W, H - ym, '#5e5b55');
    for (let y = ym; y < H; y += 2) for (let x = ruido(y, 4) % 3; x < W; x += 3 + (ruido(x, y) % 4)) if (ruido(x, y) % 5 === 0) p.pixel(x, y, ruido(x, y) % 2 ? '#4c4944' : '#706c66');
  },
  observatorio(p, W, H, ym) { p.rect(0, ym, W, H - ym, '#14161e'); for (let y = ym; y < H; y += 20) p.rect(0, y, W, 1, '#0c0d12'); },
};

function mesaTablones(p, W, H, ym) {
  p.rect(0, ym, W, H - ym, 'mesa');
  for (let y = ym; y < H; y += 22) p.rect(0, y, W, 1, 'mesaOscura');
  for (let y = ym; y < H; y += 22) {
    const off = ((y * 37) % 90);
    for (let x = off; x < W; x += 90) p.rect(x, y, 1, 22, 'mesaOscura');
  }
}

const OBJETOS = {
  laboratorio(p, W, H, ym) { // osciloscopio en la esquina
    p.rect(4, ym + 8, 64, 48, '#7a7f78'); p.rect(10, ym + 14, 40, 30, '#08140c'); p.marco(10, ym + 14, 40, 30, '#3a3f38');
    for (let i = 0; i < 3; i++) p.circulo(58, ym + 20 + i * 10, 3, '#2a2c28');
  },
  paramo(p, W, H, ym) { // radio de onda corta
    p.rect(W - 74, ym + 10, 70, 44, '#3a3a30'); p.rect(W - 68, ym + 16, 36, 12, '#c8a050'); p.circulo(W - 18, ym + 30, 8, '#1a1a16'); p.circulo(W - 18, ym + 30, 2, '#9a9a8a');
    for (let x = W - 66; x < W - 34; x += 4) p.rect(x, ym + 34, 2, 14, '#24241e');
  },
  discoteca(p, W, H, ym) { // lavamanos rajado
    p.rect(W - 70, ym, 66, 26, '#c8ccc4'); p.rect(W - 64, ym + 4, 54, 16, '#8a948c'); p.linea(W - 60, ym + 6, W - 40, ym + 18, '#3a403c');
  },
  vagon(p, W, H, ym) { // asiento de cuero
    p.rect(0, ym, 30, H - ym, '#4a2418'); p.rect(W - 30, ym, 30, H - ym, '#4a2418');
    for (let y = ym + 10; y < H; y += 26) { p.rect(4, y, 22, 1, '#2e140c'); p.rect(W - 26, y, 22, 1, '#2e140c'); }
  },
};

const cache = { clave: '', lienzo: null };

function capaFija(W, H, exp) {
  const fondo = exp?.fondo || 'generico';
  const clave = `${W}x${H}|${fondo}|${exp?.numero || 0}`;
  if (cache.clave === clave && cache.lienzo) return cache.lienzo;
  const lienzo = crearLienzo(W, H);
  const p = new Pintor(lienzo.getContext('2d'));
  const ym = 18 + Math.floor(H * 0.12); // debajo del HUD
  p.rect(0, 0, W, H, 'fondo');
  (PAREDES[fondo] || (() => {}))(p, W, ym);
  (MESAS[fondo] || mesaTablones)(p, W, H, ym);
  (OBJETOS[fondo] || (() => {}))(p, W, H, ym);
  cache.clave = clave; cache.lienzo = lienzo;
  return lienzo;
}

// ---------------------------------------------------------------- lo animado

function animado(p, W, H, t, exp) {
  const ym = 18 + Math.floor(H * 0.12); // debajo del HUD
  switch (exp?.fondo) {
    case 'vagon': { // luces del exterior que pasan por la ventana
      const x = W - ((t / 4) % (W + 60));
      if (ym > 12) p.rect(Math.max(14, x), 6, 18, Math.max(2, ym - 14), '#f2d49a');
      break;
    }
    case 'frigorifico': { // vaho que sube
      for (let i = 0; i < 4; i++) {
        const y = H - ((t / 30 + i * 90) % (H - ym));
        const x = (ruido(i, 5) % W);
        p.tramado(x, y, 40, 14, '#00000000', '#d0e4ff', 2);
      }
      break;
    }
    case 'laboratorio': { // traza del osciloscopio
      for (let x = 0; x < 38; x++) p.pixel(11 + x, ym + 29 + Math.round(Math.sin((x + t / 40) / 4) * 8), '#60ff90');
      break;
    }
    case 'barco': { // luz roja de emergencia que gira
      const on = Math.floor(t / 700) % 2 === 0;
      p.circulo(W - 14, 8, 5, on ? '#ff5030' : '#5a1a10');
      if (on) p.tramado(0, 0, W, H, '#00000000', '#ff302060', 2);
      break;
    }
    case 'observatorio': { // estrellas que titilan
      for (let i = 0; i < 12; i++) { const r = ruido(i, Math.floor(t / 400)); if (r % 3 === 0) p.pixel(W / 2 - 38 + (r % 76), r % Math.max(1, ym), '#ffffff'); }
      break;
    }
    case 'discoteca': { // el bajo retumba: la pared tiembla un pixel
      if (Math.floor(t / 230) % 4 === 0) p.rect(0, ym - 1, W, 1, '#121a15');
      break;
    }
    default: break;
  }
}

export function dibujarFondo(p, W, H, t, exp) {
  const luz = intensidadLuz(t, exp);
  p.ctx.drawImage(capaFija(W, H, exp), 0, 0);
  animado(p, W, H, t, exp);
  // Pozo de luz cenital: anillos tramados hacia la oscuridad.
  const cx = W / 2, cy = H / 2;
  const R = Math.max(W, H) * 0.62;
  const anillos = 5;
  const extra = exp?.luz?.tipo === 'oscura' ? 4 : 0;
  for (let i = anillos; i >= 1; i--) {
    const r = (R * i) / anillos;
    const nivel = Math.min(16, Math.max(0, Math.round(((i - 1) * 16) / anillos) + (16 - luz) + extra));
    if (nivel <= 0) continue;
    oscurecerFuera(p, cx, cy, r, nivel, W, H);
  }
}

function oscurecerFuera(p, cx, cy, r, nivel, W, H) {
  // Se trama con negro todo lo que esté fuera de la elipse de radio r.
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
