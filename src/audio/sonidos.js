// Catálogo de sonidos del juego, hechos con las primitivas del sintetizador.
import { tono, ruido, contexto, cortarTodo, restaurar, salidaEfectos } from './sintetizador.js';

export const SONIDOS = {
  tic() { ruido({ dur: 0.03, vol: 0.25, filtro: 'highpass', f: 3500 }); tono({ f: 1800, tipo: 'square', dur: 0.015, vol: 0.05 }); },
  ticDoble() { SONIDOS.tic(); ruido({ dur: 0.03, vol: 0.2, filtro: 'highpass', f: 4200, cuando: 0.11 }); },
  corte() {
    ruido({ dur: 0.07, vol: 0.4, filtro: 'highpass', f: 2500 });
    tono({ f: 3200, tipo: 'triangle', dur: 0.05, vol: 0.2, f2: 1400, cuando: 0.02 });
  },
  botonAbajo() { ruido({ dur: 0.05, vol: 0.4, filtro: 'lowpass', f: 900 }); tono({ f: 160, tipo: 'square', dur: 0.04, vol: 0.1 }); },
  botonArriba() { ruido({ dur: 0.04, vol: 0.25, filtro: 'bandpass', f: 1500 }); },
  tecla() { ruido({ dur: 0.03, vol: 0.35, filtro: 'bandpass', f: 2600, q: 3 }); tono({ f: 900, tipo: 'triangle', dur: 0.02, vol: 0.06 }); },
  error() {
    tono({ f: 92, tipo: 'square', dur: 0.45, vol: 0.28 });
    tono({ f: 97, tipo: 'square', dur: 0.45, vol: 0.2 });
  },
  resuelto() {
    ruido({ dur: 0.03, vol: 0.4, filtro: 'bandpass', f: 1200, q: 2 });
    tono({ f: 1320, tipo: 'sine', dur: 0.35, vol: 0.12, cuando: 0.05 });
    tono({ f: 990, tipo: 'sine', dur: 0.3, vol: 0.06, cuando: 0.05 });
  },
  hoja() {
    ruido({ dur: 0.22, vol: 0.18, filtro: 'bandpass', f: 1800, f2: 5200, q: 0.8, ataque: 0.04 });
    ruido({ dur: 0.04, vol: 0.12, filtro: 'highpass', f: 3000, cuando: 0.2 });
  },
  destornillador() {
    for (let i = 0; i < 7; i++) ruido({ dur: 0.025, vol: 0.25, filtro: 'bandpass', f: 3000 + (i % 3) * 400, q: 4, cuando: i * 0.05 });
  },
  tapa() { ruido({ dur: 0.5, vol: 0.3, filtro: 'bandpass', f: 600, f2: 1800, q: 1.5, ataque: 0.05 }); tono({ f: 80, tipo: 'triangle', dur: 0.3, vol: 0.2, cuando: 0.4 }); },
  morse(ms = 80) { tono({ f: 700, tipo: 'sine', dur: ms / 1000, vol: 0.12 }); },
  apagon() { SONIDOS.rele(); tono({ f: 60, tipo: 'sawtooth', dur: 0.4, vol: 0.08, f2: 30 }); },
  tunel() { ruido({ dur: 3.0, vol: 0.25, filtro: 'lowpass', f: 400, f2: 200, ataque: 0.3 }); },
  estatica() { ruido({ dur: 2.5, vol: 0.16, filtro: 'bandpass', f: 2500, q: 0.6, ataque: 0.05 }); ruido({ dur: 0.05, vol: 0.3, filtro: 'highpass', f: 4000, cuando: 0.4 }); },
  vibracion() { tono({ f: 38, tipo: 'square', dur: 2.8, vol: 0.12, f2: 44 }); ruido({ dur: 2.8, vol: 0.12, filtro: 'lowpass', f: 180 }); },
  alarmaBoveda() { for (let i = 0; i < 6; i++) tono({ f: i % 2 ? 660 : 880, tipo: 'square', dur: 0.28, vol: 0.05, cuando: i * 0.3 }); },
  escarcha() { ruido({ dur: 0.12, vol: 0.15, filtro: 'highpass', f: 6000, ataque: 0.01 }); },
  valvula() { ruido({ dur: 0.6, vol: 0.18, filtro: 'highpass', f: 5000, ataque: 0.1 }); },
  condensador() { tono({ f: 120, tipo: 'sawtooth', dur: 0.2, vol: 0.05, f2: 180 }); },
  alarmaNeedy() { tono({ f: 1250, tipo: 'square', dur: 0.08, vol: 0.06 }); tono({ f: 1250, tipo: 'square', dur: 0.08, vol: 0.06, cuando: 0.16 }); },
  rele() { ruido({ dur: 0.04, vol: 0.5, filtro: 'lowpass', f: 700 }); tono({ f: 70, tipo: 'square', dur: 0.06, vol: 0.2 }); },
  explosion() {
    const ac = contexto(); if (!ac) return;
    ruido({ dur: 1.2, vol: 1.0, filtro: 'lowpass', f: 3000, f2: 60, ataque: 0.005 });
    tono({ f: 55, tipo: 'sine', dur: 1.0, vol: 0.9, f2: 25 });
    // Corte en seco, y el pitido agudo que queda en los oídos.
    setTimeout(() => {
      cortarTodo();
      setTimeout(() => {
        restaurar();
        tono({ f: 4000, tipo: 'sine', dur: 3.0, vol: 0.08, ataque: 0.01 });
      }, 120);
    }, 380);
  },
  desactivada() {
    tono({ f: 140, tipo: 'sawtooth', dur: 1.4, vol: 0.06, f2: 30 });
    setTimeout(() => SONIDOS.rele(), 900);
  },
};

export function sonar(nombre, ...args) {
  const f = SONIDOS[nombre];
  if (f && contexto()) { try { f(...args); } catch { /* audio no disponible */ } }
}

export { salidaEfectos };
