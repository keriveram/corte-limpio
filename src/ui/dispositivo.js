// Wake Lock y pantalla completa: fallan en silencio si no hay soporte.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';

let candado = null;

export async function pedirWakeLock() {
  try {
    if (navigator.wakeLock && document.visibilityState === 'visible') candado = await navigator.wakeLock.request('screen');
  } catch { candado = null; }
}

export function soltarWakeLock() {
  try { if (candado) candado.release(); } catch { /* nada */ }
  candado = null;
}

export function botonPantallaCompleta() {
  const puede = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!puede) return null;
  return el('button', {
    class: 'control control--pc', 'data-accion': 'pantalla-completa', 'aria-label': t('juego.pantallaCompleta'), title: t('juego.pantallaCompleta'),
    onclick: () => {
      const d = document;
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else { const r = d.documentElement; (r.requestFullscreen || r.webkitRequestFullscreen).call(r).catch?.(() => {}); }
    },
  }, '[ ]');
}
