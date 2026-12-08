// Módulo Condensador (needy): se carga solo; mantener la palanca correcta lo descarga.
import { condicionAleatoria, evaluar, textoCondicion } from '../../core/condiciones.js';
import { t } from '../../i18n/i18n.js';
import { ledDe } from '../comun.js';

export const LLENO = 1000;
export const SUBIDA_MS = 55000;   // de vacío a lleno sin tocarlo
export const BAJADA_MS = 6000;    // de lleno a vacío con la palanca correcta
export const RETRASO_MS = 20000;  // empieza a cargarse 20 s después de iniciar el desarme

export function palancaCorrecta(reglas, bordes) {
  return reglas.cambioSi && evaluar(reglas.cambioSi, bordes) ? (reglas.palanca === 'izq' ? 'der' : 'izq') : reglas.palanca;
}

function avanzar(estado, ahora, reglas, bordes) {
  if (!estado.en || ahora <= estado.en) return 0;
  const desde = Math.max(estado.en, estado.esperaHasta);
  estado.en = ahora;
  if (ahora <= desde) return 0;
  const dt = ahora - desde;
  let errores = 0;
  const bien = estado.sostenida && estado.sostenida === palancaCorrecta(reglas, bordes);
  const sube = (dt * LLENO) / SUBIDA_MS;
  if (bien) estado.carga = Math.max(0, estado.carga - (dt * LLENO) / BAJADA_MS);
  else estado.carga += estado.sostenida ? sube * 3 : sube;
  while (estado.carga >= LLENO && errores < 5) { errores++; estado.carga -= LLENO; }
  if (errores) estado.carga = 0;
  return errores;
}

export default {
  id: 'condensador', nombre: 'condensador', peso: 0, nivelMinimo: 4, tipo: 'needy',
  clavesRecuerdo: [],
  generarReglas(rng) {
    return { palanca: rng.elegir(['izq', 'der']), cambioSi: condicionAleatoria(rng) };
  },
  paginaManual(reglas, ctx) {
    const f = ctx.filtro || ((x) => x);
    const lado = (l) => t('condensador.' + l);
    return `<p>${t('condensador.intro')}</p>
<ol class="reglas"><li>${t('condensador.p1', { lado: `<b>${lado(reglas.palanca)}</b>` })}</li><li>${f(t('condensador.p2', { borde: textoCondicion(reglas.cambioSi), lado: `<b>${lado(reglas.palanca === 'izq' ? 'der' : 'izq')}</b>` }))}</li><li>${t('condensador.p3')}</li></ol>
<p class="nota">${t('condensador.nota')}</p>`;
  },
  generarInstancia() {
    return { carga: 0, en: 0, esperaHasta: 0, sostenida: null, resuelto: false, errorEn: 0 };
  },
  alIniciar(estado, ctx) { estado.en = ctx.ahora; estado.esperaHasta = ctx.ahora + RETRASO_MS; },
  alCargar(estado) { estado.sostenida = null; },
  visible(estado) { return { carga: Math.floor(estado.carga) }; },
  tick(estado, ctx) {
    const antes = estado.carga;
    const errores = avanzar(estado, ctx.ahora, ctx.reglas, ctx.bordes);
    let sonido = null;
    if (!errores && antes < 750 && estado.carga >= 750) sonido = 'alarmaNeedy';
    return { errores, sonido };
  },
  accion(estado, idZona, evento, ctx) {
    avanzar(estado, ctx.ahora, ctx.reglas, ctx.bordes);
    if (evento.tipo === 'abajo') { estado.sostenida = idZona; return { estado, resultado: 'nada', sonido: 'condensador' }; }
    estado.sostenida = null;
    return { estado, resultado: 'nada', sonido: 'botonArriba' };
  },
  solucionar(visible, reglas, bordes) {
    if (visible.carga < 250) return [];
    const p = palancaCorrecta(reglas, bordes);
    return [{ zona: p, evento: { tipo: 'abajo' } }, { zona: p, evento: { tipo: 'arriba' }, esperaMs: Math.ceil((visible.carga * BAJADA_MS) / LLENO) + 300 }];
  },
  fesDeErratas(reglas) {
    const r = structuredClone(reglas);
    r.palanca = reglas.palanca === 'izq' ? 'der' : 'izq';
    return { reglas: r, nota: { clave: 'erratas.condensador', p: { a: 'condensador.' + reglas.palanca, b: 'condensador.' + r.palanca }, traducirP: ['a', 'b'] } };
  },
  recuerdos() { return []; },
  dibujar(estado, p, tt) {
    p.placa(ledDe(estado, tt));
    // Cuerpo del condensador
    p.rect(14, 14, 44, 76, 'sombra');
    p.bandas(16, 16, 40, 72, '#3a5a8c', '#1d2c48');
    p.rect(16, 16, 40, 6, 'plateado'); p.rect(16, 82, 40, 6, 'plateado');
    p.texto('470', 36, 42, 'luz', { alinear: 'centro' }); p.texto('UF', 36, 52, 'luz', { alinear: 'centro' });
    // Medidor
    const h = 72, nivel = Math.min(h, Math.floor((estado.carga * h) / LLENO));
    p.rect(70, 14, 20, 78, 'sombra');
    p.rect(72, 16, 16, h, 'pantalla');
    p.rect(72, 16, 16, Math.floor(h / 4), '#3a1410');
    const c = estado.carga >= 750 ? 'ledRojo' : estado.carga >= 500 ? 'ledAmbar' : 'ledVerde';
    p.rect(72, 16 + h - nivel, 16, nivel, c);
    for (let i = 1; i < 4; i++) p.rect(70, 16 + (h * i) / 4, 4, 1, 'luz');
    if (estado.carga >= 750 && Math.floor(tt / 250) % 2) p.marco(70, 14, 20, 78, 'ledRojo');
    // Chispa al descargar
    if (estado.sostenida && Math.floor(tt / 80) % 2) { p.linea(58, 30, 66, 24, 'ledAmbar'); p.linea(66, 24, 62, 34, 'ledAmbar'); }
    // Palancas
    for (const [id, x] of [['izq', 12], ['der', 70]]) {
      const abajo = estado.sostenida === id;
      p.rect(x, 98, 46, 24, 'sombra');
      p.rect(x + 2, 100, 42, 20, 'metalOscuro');
      p.rect(x + 18, abajo ? 106 : 96, 10, abajo ? 10 : 14, 'plasticoClaro');
      p.rect(x + 15, abajo ? 112 : 94, 16, 5, 'rojo');
      p.texto(id === 'izq' ? 'I' : 'D', x + 6, 106, 'luz');
    }
  },
  zonas() {
    return [{ id: 'izq', x: 10, y: 92, w: 50, h: 32 }, { id: 'der', x: 68, y: 92, w: 50, h: 32 }];
  },
};
