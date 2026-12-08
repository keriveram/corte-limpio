// Ambientes sonoros por expediente, procedurales y a volumen bajo.
import { contexto, salidaAmbiente, bufRuido } from './sintetizador.js';

let nodos = [];
let temporizadores = [];

export function detenerAmbiente() {
  for (const n of nodos) { try { n.stop ? n.stop() : n.disconnect(); } catch { /* ya detenido */ } }
  for (const id of temporizadores) clearInterval(id);
  nodos = []; temporizadores = [];
}

function ruidoContinuo(filtro, f, q, vol) {
  const ac = contexto();
  const s = ac.createBufferSource(); s.buffer = bufRuido(); s.loop = true;
  const fl = ac.createBiquadFilter(); fl.type = filtro; fl.frequency.value = f; fl.Q.value = q;
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(fl); fl.connect(g); g.connect(salidaAmbiente());
  s.start();
  nodos.push(s);
  return { s, fl, g };
}

function zumbido(f, vol, tipo = 'sawtooth') {
  const ac = contexto();
  const o = ac.createOscillator(); o.type = tipo; o.frequency.value = f;
  const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f * 3;
  const g = ac.createGain(); g.gain.value = vol;
  o.connect(fl); fl.connect(g); g.connect(salidaAmbiente());
  o.start(); nodos.push(o);
  return { o, g };
}

function pulso(cadaMs, fn) { temporizadores.push(setInterval(fn, cadaMs)); }

function golpeGrave(f, vol, dur) {
  const ac = contexto(); const t = ac.currentTime;
  const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 2, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(salidaAmbiente()); o.start(t); o.stop(t + dur + 0.05);
}

const AMBIENTES = {
  discoteca() { pulso(500, () => golpeGrave(48, 0.5, 0.25)); ruidoContinuo('lowpass', 300, 0.7, 0.05); zumbido(120, 0.015, 'square'); },
  nevera() { zumbido(60, 0.05); ruidoContinuo('bandpass', 900, 0.5, 0.05); },
  tren() { ruidoContinuo('lowpass', 500, 0.8, 0.1); pulso(900, () => { golpeGrave(70, 0.25, 0.12); setTimeout(() => golpeGrave(70, 0.2, 0.1), 160); }); },
  notaria() { ruidoContinuo('lowpass', 200, 0.5, 0.02); pulso(1000, () => golpeGrave(900, 0.02, 0.03)); },
  laboratorio() { zumbido(60, 0.035, 'square'); ruidoContinuo('highpass', 6000, 0.5, 0.01); },
  viento() { const r = ruidoContinuo('bandpass', 500, 1.2, 0.12); pulso(400, () => { const ac = contexto(); r.fl.frequency.setTargetAtTime(300 + ((ac.currentTime * 997) % 700), ac.currentTime, 0.4); }); },
  motor() { zumbido(42, 0.08); zumbido(84, 0.03); ruidoContinuo('lowpass', 250, 0.6, 0.08); },
  boveda() { zumbido(100, 0.02, 'square'); ruidoContinuo('lowpass', 120, 0.5, 0.03); },
  observatorio() { ruidoContinuo('bandpass', 250, 2, 0.04); zumbido(55, 0.015, 'sine'); },
};

export function iniciarAmbiente(nombre) {
  detenerAmbiente();
  if (!contexto() || !nombre || !AMBIENTES[nombre]) return;
  try { AMBIENTES[nombre](); } catch { /* sin audio */ }
}
