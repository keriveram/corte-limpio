// Lienzo de baja resolución con escalado entero en píxeles reales (image-rendering: pixelated).

export class Lienzo {
  /** @param {HTMLElement} contenedor */
  constructor(contenedor) {
    this.contenedor = contenedor;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'lienzo';
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    contenedor.append(this.canvas);
    this.W = 256; this.H = 400; this.k = 1;
    this.ajustar();
    this._obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.ajustar()) : null;
    if (this._obs) this._obs.observe(contenedor);
    else window.addEventListener('resize', () => this.ajustar());
  }

  ajustar() {
    const dpr = window.devicePixelRatio || 1;
    const r = this.contenedor.getBoundingClientRect();
    const devW = Math.max(200, Math.floor(r.width * dpr));
    const devH = Math.max(200, Math.floor(r.height * dpr));
    // Escala para que la cara de la bomba llene el espacio. Entera cuando es grande (píxeles parejos);
    // fraccionaria cuando es pequeña (mejor algo disparejo que diminuto).
    const vertical = devH >= devW;
    let k = vertical ? Math.min(devW / 282, devH / 432) : Math.min(devW / 414, devH / 300);
    k = k >= 3 ? Math.floor(k) : Math.max(0.5, k);
    const W = Math.floor(devW / k), H = Math.floor(devH / k);
    if (W === this.W && H === this.H && k === this.k && this.canvas.width === W) return;
    this.W = W; this.H = H; this.k = k;
    this.canvas.width = W; this.canvas.height = H;
    this.canvas.style.width = (W * k) / dpr + 'px';
    this.canvas.style.height = (H * k) / dpr + 'px';
    this.ctx.imageSmoothingEnabled = false;
  }

  /** Coordenadas internas a partir de un evento de puntero. */
  aInterno(ev) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: Math.floor(((ev.clientX - r.left) / r.width) * this.W),
      y: Math.floor(((ev.clientY - r.top) / r.height) * this.H),
    };
  }

  destruir() {
    if (this._obs) this._obs.disconnect();
    this.canvas.remove();
  }
}
