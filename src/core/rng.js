// Generador pseudoaleatorio propio y determinista: hash cyrb128 + sfc32.
// Solo enteros de 32 bits. Nunca usar el azar del navegador (Math) en la generación de reglas.

/**
 * Hash de texto a 4 enteros de 32 bits (cyrb128, dominio público).
 * @param {string} str
 * @returns {[number, number, number, number]}
 */
export function cyrb128(str) {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

/** Hash corto en hexadecimal (8 caracteres). */
export function hashHex(str) {
  return cyrb128(str)[0].toString(16).padStart(8, '0');
}

/**
 * sfc32: devuelve una función que produce enteros sin signo de 32 bits.
 */
export function sfc32(a, b, c, d) {
  return function () {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return t >>> 0;
  };
}

export class Rng {
  /** @param {string} semilla */
  constructor(semilla) {
    this.semilla = String(semilla);
    const [a, b, c, d] = cyrb128(this.semilla);
    this._f = sfc32(a, b, c, d);
    for (let i = 0; i < 12; i++) this._f(); // calentar
  }
  /** Entero sin signo de 32 bits. */
  u32() { return this._f(); }
  /** Entero uniforme en [0, n). Sin sesgo (rechazo). */
  int(n) {
    if (!(n > 0) || n !== Math.floor(n)) throw new Error('Rng.int: n inválido ' + n);
    if (n === 1) return 0;
    const lim = 4294967296 - (4294967296 % n);
    let x;
    do { x = this._f(); } while (x >= lim);
    return x % n;
  }
  /** Entero uniforme en [a, b] (ambos incluidos). */
  rango(a, b) { return a + this.int(b - a + 1); }
  /** Verdadero con probabilidad num/den. */
  azar(num, den) { return this.int(den) < num; }
  /** Elemento al azar. */
  elegir(lista) { return lista[this.int(lista.length)]; }
  /** Copia barajada (Fisher-Yates). */
  barajar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  /** k elementos distintos al azar (en orden aleatorio). */
  muestra(lista, k) { return this.barajar(lista).slice(0, k); }
  /** Elección ponderada con pesos enteros. */
  ponderado(lista, pesos) {
    let total = 0;
    for (const p of pesos) total += p;
    let r = this.int(total);
    for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r < 0) return lista[i]; }
    return lista[lista.length - 1];
  }
  /** Generador hijo independiente, derivado de la semilla y una etiqueta. */
  hijo(etiqueta) { return new Rng(this.semilla + '/' + etiqueta); }
}

/** Comparadores explícitos para sort(). */
export const porNumero = (a, b) => a - b;
export const porTexto = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
