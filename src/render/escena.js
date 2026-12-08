// Escena de la bomba: mesa, carcasa, caras, bordes, zoom y HUD. Todo en el lienzo de baja resolución.
import { Pintor } from './pintor.js';
import { modulo } from '../modulos/registro.js';
import { modulosVisibles, restanteMs, capaResuelta } from '../core/partida.js';
import { textoReloj } from '../core/temporizador.js';
import { fabricanteDe } from '../core/bordes.js';
import { codigoVerificacion } from '../core/verificacion.js';
import { t as tx } from '../i18n/i18n.js';
import { dibujarPuerto, dibujarFigura, dibujarCandado, sieteSegmentos } from './dibujos.js';
import { dibujarFondo, intensidadLuz } from './fondos.js';
import { postprocesar } from './postproceso.js';
import { peligroActivo, sacudida, dibujarPeligro, manchaEscarcha, dibujarEscarcha, hojaPapel, dibujarHoja, CELDA } from './peligros.js';

export const CARAS = ['frente', 'derecha', 'atras', 'izquierda'];
const MOD = 128, GAP = 4, PAD = 6, HUD = 18;

export class Escena {
  /** @param {import('./lienzo.js').Lienzo} lienzo */
  constructor(lienzo, opciones = {}) {
    this.l = lienzo;
    this.p = new Pintor(lienzo.ctx);
    this.vista = 'frente'; // frente | derecha | atras | izquierda | arriba
    this.zoom = null; // uid del módulo ampliado
    this.temblor = 0;
    this.opciones = opciones; // { daltonico, expediente, efectos }
    this.destello = 0;
    // Peligros del escenario
    this.peligro = null;
    this.nuevoPeligro = null;
    this.peligrosVistos = new Set();
    this.escarcha = new Map(); // uid → Set de celdas tapadas
    this.hojas = [];
    this.foco = null;
  }

  /** Peligros persistentes: ¿el toque cae sobre una hoja o sobre escarcha? (se lo come el peligro) */
  toquePeligro(partida, x, y) {
    for (let i = this.hojas.length - 1; i >= 0; i--) {
      const h = this.hojas[i];
      if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { this.hojas.splice(i, 1); return 'hoja'; }
    }
    const c = this.celdaEscarcha(partida, x, y);
    if (c) return 'escarcha';
    return null;
  }

  celdaEscarcha(partida, x, y) {
    if (!this.zoom) return null;
    const celdas = this.escarcha.get(this.zoom);
    if (!celdas || !celdas.size) return null;
    const { z, ox, oy } = this.geomZoom();
    const lx = Math.floor((x - ox) / z / CELDA), ly = Math.floor((y - oy) / z / CELDA);
    if (lx < 0 || ly < 0 || lx >= 16 || ly >= 16) return null;
    return celdas.has(ly * 16 + lx) ? { celdas, lx, ly } : null;
  }

  /** Frotar la escarcha: borra las celdas cercanas al dedo. @returns {boolean} */
  frotar(partida, x, y) {
    if (!this.zoom) return false;
    const celdas = this.escarcha.get(this.zoom);
    if (!celdas) return false;
    const { z, ox, oy } = this.geomZoom();
    const lx = Math.floor((x - ox) / z / CELDA), ly = Math.floor((y - oy) / z / CELDA);
    let borro = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) borro = celdas.delete((ly + dy) * 16 + (lx + dx)) || borro;
    if (!celdas.size) this.escarcha.delete(this.zoom);
    return borro;
  }

  actualizarPeligro(partida, ahora) {
    const exp = this.opciones.expediente;
    const pel = this.opciones.peligros === false ? null : peligroActivo(partida, exp, ahora);
    this.peligro = pel;
    if (!pel || this.peligrosVistos.has(pel.clave)) return;
    this.peligrosVistos.add(pel.clave);
    this.nuevoPeligro = pel.tipo;
    if (pel.tipo === 'escarcha') {
      const cand = modulosVisibles(partida).filter((m) => modulo(m.id).tipo === 'normal' && !m.estado.resuelto);
      if (cand.length) {
        const m = cand[pel.h % cand.length];
        const previas = this.escarcha.get(m.uid) || new Set();
        for (const c of manchaEscarcha(pel.h)) previas.add(c);
        this.escarcha.set(m.uid, previas);
      }
    } else if (pel.tipo === 'papeleo' && this.hojas.length < 3) {
      this.hojas.push(hojaPapel(pel.h, this.l.W, this.l.H, HUD));
    }
  }

  get vertical() { return this.l.H >= this.l.W; }
  get cols() { return this.vertical ? 2 : 3; }
  get filas() { return this.vertical ? 3 : 2; }

  /** Tamaño de la carcasa (cara) en píxeles internos. */
  tamCara() {
    return { w: this.cols * MOD + (this.cols - 1) * GAP + 2 * PAD, h: this.filas * MOD + (this.filas - 1) * GAP + 2 * PAD };
  }

  /** Transformación de la cara: escala y origen. */
  geomCara() {
    const { w, h } = this.tamCara();
    const dispW = this.l.W - 8, dispH = this.l.H - HUD - 8;
    let s = Math.min(dispW / w, dispH / h);
    s = s >= 1 ? Math.min(2, Math.floor(s)) : s;
    const ox = Math.floor((this.l.W - w * s) / 2);
    const oy = HUD + Math.floor((this.l.H - HUD - h * s) / 2);
    return { s, ox, oy, w, h };
  }

  posSlot(slot) {
    const c = slot % this.cols, f = Math.floor(slot / this.cols);
    return { x: PAD + c * (MOD + GAP), y: PAD + f * (MOD + GAP) };
  }

  geomZoom() {
    const z = Math.max(1, Math.floor(Math.min((this.l.W - 8) / MOD, (this.l.H - HUD - 8) / MOD)));
    return { z, ox: Math.floor((this.l.W - MOD * z) / 2), oy: HUD + Math.floor((this.l.H - HUD - MOD * z) / 2) };
  }

  /** Módulos de la cara indicada en la capa visible. */
  modulosCara(partida, cara) {
    return modulosVisibles(partida).filter((m) => m.cara === cara);
  }

  /** Qué hay bajo un punto (coordenadas internas). */
  impacto(partida, x, y) {
    if (this.zoom || this.vista === 'arriba') {
      const { z, ox, oy } = this.geomZoom();
      const lx = (x - ox) / z, ly = (y - oy) / z;
      const obj = this.objetoZoom(partida);
      if (!obj) return null;
      if (lx < 0 || ly < 0 || lx >= MOD || ly >= MOD) return { tipo: 'fuera' };
      const def = modulo(obj.id);
      for (const zn of def.zonas(obj.estado)) {
        if (lx >= zn.x && lx < zn.x + zn.w && ly >= zn.y && ly < zn.y + zn.h) return { tipo: 'zona', uid: obj.uid, zona: zn.id };
      }
      return { tipo: 'modulo', uid: obj.uid };
    }
    if (this.vista === 'frente' || this.vista === 'atras') {
      const g = this.geomCara();
      const lx = (x - g.ox) / g.s, ly = (y - g.oy) / g.s;
      for (const m of this.modulosCara(partida, this.vista)) {
        const ps = this.posSlot(m.slot);
        if (lx >= ps.x && lx < ps.x + MOD && ly >= ps.y && ly < ps.y + MOD) return { tipo: 'slot', uid: m.uid };
      }
    }
    return null;
  }

  objetoZoom(partida) {
    if (this.vista === 'arriba' && !this.zoom) {
      return partida.tapas.find((tp) => tp.capa === partida.capaActual) || null;
    }
    return partida.modulos.find((m) => m.uid === this.zoom) || null;
  }

  // ------------------------------------------------------------------ dibujo
  dibujar(partida, ahora, codigoVerif) {
    const p = this.p, ctx = this.l.ctx;
    p.t = ahora;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.actualizarPeligro(partida, ahora);
    dibujarFondo(p, this.l.W, this.l.H, ahora, this.opciones.expediente);
    // Temblor de cámara
    let dx = 0, dy = 0;
    if (this.temblor > ahora && this.opciones.efectos !== false) {
      const f = Math.floor((this.temblor - ahora) / 40);
      dx = (f % 3) - 1; dy = ((f >> 1) % 3) - 1;
    }
    const [sx, sy] = sacudida(this.peligro, ahora);
    dx += sx; dy += sy;
    if (this.zoom || this.vista === 'arriba') this.dibujarZoom(partida, ahora, dx, dy, codigoVerif);
    else this.dibujarCara(partida, ahora, dx, dy, codigoVerif);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    dibujarPeligro(p, this.peligro, this.l.W, this.l.H, HUD, ahora, this.foco);
    for (const h of this.hojas) dibujarHoja(p, h);
    this.dibujarTapaLevantada(ahora);
    this.dibujarHUD(partida, ahora);
    if (partida.fase === 'lectura') this.dibujarBloqueo(ahora);
    if (this.opciones.efectos !== false) postprocesar(ctx, this.l.W, this.l.H, ahora, { bajonLuz: intensidadLuz(ahora, this.opciones.expediente) < 16 });
  }

  /** Al abrir una capa: la tapa de la carcasa sube y se va (600 ms). */
  dibujarTapaLevantada(ahora) {
    if (!this.tapaEn || ahora - this.tapaEn > 650 || this.opciones.efectos === false) return;
    const p = this.p, W = this.l.W, H = this.l.H;
    const f = (ahora - this.tapaEn) / 650;
    const y = Math.floor(HUD - (H - HUD) * f * f);
    const alto = H - HUD;
    p.rect(8, y + 6, W - 16, alto - 12, 'metal');
    p.tramado(8, y + 6, W - 16, alto - 12, 'metal', 'metalOscuro', 5);
    p.marco(8, y + 6, W - 16, alto - 12, 'sombra', 2);
    p.rect(8, y + alto - 10, W - 16, 4, 'sombra');
  }

  /** El LED de cada módulo se refleja en la carcasa, en la ranura de arriba. */
  reflejoLed(estado, ps, ahora) {
    const c = estado.resuelto ? '#7be05260' : estado.errorEn && ahora - estado.errorEn < 900 ? '#ee4a2e70' : null;
    if (!c) return;
    this.p.rect(ps.x + 106, ps.y - 3, 20, 2, c);
    this.p.rect(ps.x + 129, ps.y + 2, 2, 12, c);
  }

  dibujarCarcasa(w, h, interior) {
    const p = this.p;
    p.rect(4, h, w - 4, 6, 'sombra'); // sombra en la mesa
    p.rect(0, 0, w, h, interior ? 'metalOscuro' : 'metal');
    p.tramado(0, 0, w, 4, 'metal', 'metalClaro', 10);
    p.tramado(0, h - 5, w, 5, 'metal', 'metalOscuro', 10);
    p.rect(0, 0, 1, h, 'metalClaro'); p.rect(w - 1, 0, 1, h, 'sombra');
    p.marco(0, 0, w, h, 'sombra');
    for (const [x, y] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) p.tornillito(x, y);
    if (interior) p.tramado(1, 1, w - 2, h - 2, 'metalOscuro', 'acento', 1);
  }

  dibujarCara(partida, ahora, dx, dy, codigoVerif) {
    const g = this.geomCara();
    const ctx = this.l.ctx, p = this.p;
    ctx.setTransform(g.s, 0, 0, g.s, g.ox + dx, g.oy + dy);
    const interior = partida.capaActual > 1;
    this.dibujarCarcasa(g.w, g.h, interior && (this.vista === 'frente' || this.vista === 'atras'));
    if (this.vista === 'frente' || this.vista === 'atras') {
      const mods = this.modulosCara(partida, this.vista);
      // Huecos vacíos
      for (let s = 0; s < this.cols * this.filas; s++) {
        const ps = this.posSlot(s);
        if (this.vista === 'frente' && s === 0) continue;
        if (mods.some((m) => m.slot === s)) continue;
        p.rect(ps.x, ps.y, MOD, MOD, 'metalOscuro');
        p.tramado(ps.x + 2, ps.y + 2, MOD - 4, MOD - 4, 'metalOscuro', 'metal', 3);
        p.texto(this.vista === 'atras' && !mods.length && s === 2 ? tx('escena.noAbrir') : '', ps.x + 64, ps.y + 60, 'metal', { alinear: 'centro' });
      }
      if (this.vista === 'frente') this.dibujarReloj(partida, ahora, this.posSlot(0));
      for (const m of mods) {
        const ps = this.posSlot(m.slot);
        ctx.setTransform(g.s, 0, 0, g.s, g.ox + dx + ps.x * g.s, g.oy + dy + ps.y * g.s);
        modulo(m.id).dibujar(m.estado, p, ahora, this.ctxDibujo(partida, m, ahora));
        if (this.escarcha.has(m.uid)) dibujarEscarcha(p, this.escarcha.get(m.uid), ahora);
      }
      ctx.setTransform(g.s, 0, 0, g.s, g.ox + dx, g.oy + dy);
      for (const m of mods) this.reflejoLed(m.estado, this.posSlot(m.slot), ahora);
    } else if (this.vista === 'derecha') this.dibujarDerecha(partida, g);
    else if (this.vista === 'izquierda') this.dibujarIzquierda(partida, g);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  ctxDibujo(partida, m, ahora) {
    return { daltonico: !!this.opciones.daltonico, partida, ahora, reloj: textoReloj(restanteMs(partida, ahora)), bordes: partida.bordes };
  }

  dibujarZoom(partida, ahora, dx, dy, codigoVerif) {
    const { z, ox, oy } = this.geomZoom();
    const ctx = this.l.ctx, p = this.p;
    const obj = this.objetoZoom(partida);
    ctx.setTransform(z, 0, 0, z, ox + dx, oy + dy);
    if (!obj) {
      // Arriba sin tapa: placa con la calcomanía de verificación.
      p.placa('apagado');
      this.dibujarCalcomaniaVerif(18, 40, codigoVerif);
      p.texto(tx('escena.sinTapa'), 64, 100, 'metalClaro', { alinear: 'centro' });
    } else {
      const def = modulo(obj.id);
      def.dibujar(obj.estado, p, ahora, { ...this.ctxDibujo(partida, obj, ahora), codigoVerif, bloqueada: def.tipo === 'tapa' && !capaResuelta(partida, obj.capa) });
      if (this.escarcha.has(obj.uid)) dibujarEscarcha(p, this.escarcha.get(obj.uid), ahora);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  dibujarCalcomaniaVerif(x, y, codigo) {
    const p = this.p;
    p.rect(x, y, 92, 34, 'papel');
    p.tramado(x, y + 28, 92, 6, 'papel', '#a8a088', 6);
    p.marco(x, y, 92, 34, 'tinta');
    p.texto(tx('escena.verif'), x + 46, y + 5, 'tinta', { alinear: 'centro' });
    p.texto(codigo || '--', x + 46, y + 16, 'rojo', { alinear: 'centro', escala: 2 });
  }

  dibujarReloj(partida, ahora, ps) {
    const p = this.p;
    const x = ps.x, y = ps.y;
    p.rect(x, y, MOD, MOD, 'sombra');
    p.rect(x + 2, y + 2, MOD - 4, MOD - 4, 'plastico');
    p.tramado(x + 2, y + 2, MOD - 4, 6, 'plastico', 'plasticoClaro', 8);
    p.rect(x + 10, y + 30, 108, 44, '#120706');
    p.marco(x + 9, y + 29, 110, 46, 'metalOscuro');
    const txt = textoReloj(restanteMs(partida, ahora));
    sieteSegmentos(p, txt, x + 14, y + 36, 'ledRojo', '#2a0d0a');
    // Errores
    p.texto(tx('escena.errores'), x + 12, y + 88, 'metalClaro');
    for (let i = 0; i < partida.maxErrores; i++) {
      const on = i < partida.errores;
      p.circulo(x + 16 + i * 14, y + 108, 4, 'sombra');
      p.circulo(x + 16 + i * 14, y + 108, 3, on ? 'ledRojo' : 'ledApagado');
    }
    p.texto(partida.fase === 'lectura' ? tx('escena.enEspera') : '', x + 64, y + 14, 'ledAmbar', { alinear: 'centro' });
  }

  dibujarDerecha(partida, g) {
    const p = this.p, b = partida.bordes;
    // Placa de serie
    const px = 16, py = 18;
    p.rect(px, py, 140, 46, 'plateado');
    p.tramado(px, py + 38, 140, 8, 'plateado', 'gris', 8);
    p.marco(px, py, 140, 46, 'sombra');
    for (const [x, y] of [[px + 3, py + 3], [px + 133, py + 3], [px + 3, py + 39], [px + 133, py + 39]]) p.circulo(x + 1, y + 1, 2, 'gris');
    p.texto(tx('escena.serie'), px + 12, py + 6, 'tinta');
    p.texto(b.serie, px + 12, py + 20, 'negro', { escala: 2, espacio: 2 });
    // Puertos
    p.texto(tx('escena.puertos'), 16, 80, 'luz');
    b.puertos.forEach((pt, i) => {
      const x = 16 + (i % 2) * 120, y = 94 + Math.floor(i / 2) * 58;
      p.rect(x, y, 108, 50, 'metalOscuro');
      p.marco(x, y, 108, 50, 'sombra');
      dibujarPuerto(p, pt, x + 28, y + 6);
      p.texto(tx('puertos.' + pt).toUpperCase(), x + 54, y + 38, 'luz', { alinear: 'centro' });
    });
    if (!b.puertos.length) p.texto(tx('escena.sinPuertos'), 16, 96, 'metal');
    // Indicadores
    const iy = g.h - 74;
    p.texto(tx('escena.indicadores'), 16, iy, 'luz');
    b.indicadores.forEach((ind, i) => {
      const x = 16 + i * 80, y = iy + 14;
      p.rect(x, y, 72, 30, 'negro');
      p.marco(x, y, 72, 30, 'sombra');
      p.circulo(x + 12, y + 15, 5, 'sombra');
      p.circulo(x + 12, y + 15, 4, ind.encendido ? 'ledAmbar' : 'ledApagado');
      if (ind.encendido) p.pixel(x + 11, y + 13, 'blanco');
      p.texto(ind.etiqueta, x + 24, y + 9, 'blanco', { escala: 2 });
    });
    if (!b.indicadores.length) p.texto(tx('escena.sinIndicadores'), 16, iy + 16, 'metal');
  }

  dibujarIzquierda(partida, g) {
    const p = this.p, b = partida.bordes;
    p.texto(tx('escena.pilas'), 16, 16, 'luz');
    b.portapilas.forEach((tipo, i) => {
      const x = 16 + (i % 2) * 120, y = 30 + Math.floor(i / 2) * 70;
      p.rect(x, y, 108, 60, 'plastico');
      p.marco(x, y, 108, 60, 'sombra');
      if (tipo === 'AA') {
        for (let k = 0; k < 2; k++) {
          const by = y + 10 + k * 22;
          p.rect(x + 10, by, 84, 16, 'cobre'); p.rect(x + 10, by + 12, 84, 4, 'cafe');
          p.rect(x + 94, by + 5, 4, 6, 'plateado');
          p.texto('AA', x + 46, by + 5, 'negro', { alinear: 'centro' });
        }
      } else {
        p.rect(x + 10, y + 8, 84, 44, 'negro'); p.rect(x + 10, y + 8, 84, 6, 'gris');
        p.rect(x + 94, y + 22, 6, 14, 'plateado');
        p.texto('D', x + 52, y + 24, 'amarillo', { alinear: 'centro', escala: 2 });
      }
    });
    if (!b.portapilas.length) p.texto(tx('escena.sinPilas'), 16, 34, 'metal');
    // Calcomanía del fabricante y fecha
    const f = fabricanteDe(b);
    const fy = g.h - 100;
    p.rect(16, fy, 150, 56, f.color === 'blanco' ? 'blanco' : f.color);
    p.marco(16, fy, 150, 56, 'sombra');
    dibujarFigura(p, f.figura, 22, fy + 8, 40, f.color === 'negro' || f.color === 'azul' || f.color === 'rojo' || f.color === 'verde' ? 'blanco' : 'negro');
    const nombre = tx('fabricantes.' + f.id + '.nombre').toUpperCase();
    const partes = nombre.split(' ');
    const l1 = partes.length > 1 ? partes.slice(0, -1).join(' ') : nombre;
    const l2 = partes.length > 1 ? partes[partes.length - 1] : '';
    const tc = f.color === 'amarillo' || f.color === 'blanco' ? 'negro' : 'blanco';
    p.texto(l1, 70, fy + 16, tc); p.texto(l2, 70, fy + 28, tc);
    p.rect(16, fy + 64, 150, 20, 'papel');
    p.texto(tx('escena.fabricado', { mes: String(b.mes).padStart(2, '0'), anio: b.anio }), 22, fy + 70, 'tinta');
  }

  dibujarHUD(partida, ahora) {
    const p = this.p, W = this.l.W;
    p.rect(0, 0, W, HUD, 'sombra');
    p.rect(0, HUD - 1, W, 1, 'metalOscuro');
    const ms = restanteMs(partida, ahora);
    const urgente = partida.fase === 'desarme' && ms < 30000;
    const parp = urgente && Math.floor(ahora / 250) % 2 === 0;
    p.texto(textoReloj(ms), 6, 3, parp ? 'ledAmbar' : 'ledRojo', { escala: 2 });
    for (let i = 0; i < partida.maxErrores; i++) p.circulo(74 + i * 10, 9, 3, i < partida.errores ? 'ledRojo' : 'ledApagado');
    const mz = this.zoom && partida.modulos.find((m) => m.uid === this.zoom);
    const nombreVista = mz ? tx('modulos.' + modulo(mz.id).nombre) : tx('escena.vista.' + this.vista);
    p.texto(nombreVista.toUpperCase(), W - 6, 6, 'metalClaro', { alinear: 'der' });
  }

  dibujarBloqueo(ahora) {
    const p = this.p, W = this.l.W, H = this.l.H;
    // Tapa de acrílico: reflejos diagonales y un candado.
    for (let i = -H; i < W; i += 46) p.linea(i, H, i + H, 0, '#ffffff10', 2);
    p.tramado(0, HUD, W, H - HUD, '#00000000', '#00000055', 2);
    dibujarCandado(p, W - 22, HUD + 6);
  }
}
