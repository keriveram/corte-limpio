// Sintetizador con Web Audio: todo el sonido se genera en código (sin archivos).
import { leer, escribir } from '../core/persistencia.js';

let ac = null;
let master = null, sfx = null, amb = null;
let ruidoBuf = null;
export const volumen = leer('volumen', { general: 80, efectos: 90, ambiente: 50, silencio: false });

export function contexto() { return ac; }

/** Crea/desbloquea el AudioContext (llamar en el primer toque). */
export function desbloquear() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  if (!ac) {
    ac = new AC();
    master = ac.createGain(); master.connect(ac.destination);
    sfx = ac.createGain(); sfx.connect(master);
    amb = ac.createGain(); amb.connect(master);
    aplicarVolumen();
    // Búfer de ruido blanco reutilizable (2 s).
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    let x = 12345;
    for (let i = 0; i < d.length; i++) { x = (x * 1103515245 + 12345) >>> 0; d[i] = (x / 4294967296) * 2 - 1; }
  }
  if (ac.state === 'suspended') ac.resume();
  // Truco de iOS: un búfer silencioso.
  const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0);
}

export function aplicarVolumen() {
  escribir('volumen', volumen);
  if (!ac) return;
  const g = volumen.silencio ? 0 : volumen.general / 100;
  master.gain.setValueAtTime(g, ac.currentTime);
  sfx.gain.setValueAtTime(volumen.efectos / 100, ac.currentTime);
  amb.gain.setValueAtTime((volumen.ambiente / 100) * 0.6, ac.currentTime);
}

export function salidaEfectos() { return sfx; }
export function salidaAmbiente() { return amb; }
export function bufRuido() { return ruidoBuf; }

/** Corta todo el audio en seco (explosión). */
export function cortarTodo() {
  if (!ac) return;
  const t = ac.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(0, t);
}

export function restaurar() {
  if (!ac) return;
  aplicarVolumen();
}

// ---------------------------------------------------------------- primitivas
/** Tono simple con envolvente. */
export function tono({ f = 440, tipo = 'sine', dur = 0.1, vol = 0.3, ataque = 0.002, f2 = null, destino = null, cuando = 0 }) {
  if (!ac) return;
  const t = ac.currentTime + cuando;
  const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(destino || sfx);
  o.start(t); o.stop(t + dur + 0.05);
}

/** Ráfaga de ruido filtrado. */
export function ruido({ dur = 0.1, vol = 0.3, filtro = 'bandpass', f = 2000, f2 = null, q = 1, ataque = 0.002, destino = null, cuando = 0 }) {
  if (!ac) return;
  const t = ac.currentTime + cuando;
  const s = ac.createBufferSource(); s.buffer = ruidoBuf;
  const fl = ac.createBiquadFilter(); fl.type = filtro; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(destino || sfx);
  s.start(t, (t * 7.3) % 1.5); s.stop(t + dur + 0.05);
}
