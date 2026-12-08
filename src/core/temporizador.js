// Temporizador basado en un ancla absoluta: no se desfasa si el navegador se duerme.
// restante(t) = anclaRestante - (t - anclaReal) * tasaPermil / 1000

export function crearReloj(totalMs, ahora) {
  return { anclaReal: ahora, anclaRestante: totalMs, tasaPermil: 1000 };
}

export function restante(reloj, ahora) {
  const r = reloj.anclaRestante - ((ahora - reloj.anclaReal) * reloj.tasaPermil) / 1000;
  return r > 0 ? r : 0;
}

/** Cambia la velocidad sin saltos: se vuelve a anclar en el instante actual. */
export function acelerar(reloj, ahora, factorPermil) {
  const r = restante(reloj, ahora);
  return { anclaReal: ahora, anclaRestante: r, tasaPermil: Math.round((reloj.tasaPermil * factorPermil) / 1000) };
}

/** Instante real en que el reloj llega a cero. */
export function instanteFin(reloj) {
  return reloj.anclaReal + (reloj.anclaRestante * 1000) / reloj.tasaPermil;
}

/** "MM:SS" con segundos redondeados hacia arriba (0:00 solo al explotar). */
export function textoReloj(ms) {
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
