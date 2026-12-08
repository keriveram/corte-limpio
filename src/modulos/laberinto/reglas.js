// Laberinto ciego: 9 mapas de 6×6 generados por semilla; dos marcas identifican el mapa.
export const N = 6;
export const N_MAPAS = 9;
export const DIRS = { arriba: [0, -1, 1, 4], derecha: [1, 0, 2, 8], abajo: [0, 1, 4, 1], izquierda: [-1, 0, 8, 2] };
// bits: 1 = abierto hacia arriba, 2 = derecha, 4 = abajo, 8 = izquierda

function generarMapa(rng) {
  const celdas = new Array(N * N).fill(0);
  const visitado = new Array(N * N).fill(false);
  const pila = [rng.int(N * N)];
  visitado[pila[0]] = true;
  while (pila.length) {
    const c = pila[pila.length - 1];
    const x = c % N, y = Math.floor(c / N);
    const vecinos = [];
    for (const [nombre, [dx, dy]] of Object.entries(DIRS)) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < N && ny < N && !visitado[ny * N + nx]) vecinos.push(nombre);
    }
    if (!vecinos.length) { pila.pop(); continue; }
    vecinos.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const d = rng.elegir(vecinos);
    const [dx, dy, bit, opuesto] = DIRS[d];
    const n = (y + dy) * N + (x + dx);
    celdas[c] |= bit; celdas[n] |= opuesto;
    visitado[n] = true; pila.push(n);
  }
  // Algunos atajos para que no sea un árbol perfecto (más caminos posibles).
  for (let k = 0; k < 3; k++) {
    const c = rng.int(N * N), x = c % N, y = Math.floor(c / N);
    if (x < N - 1 && rng.azar(1, 2)) { celdas[c] |= 2; celdas[c + 1] |= 8; }
    else if (y < N - 1) { celdas[c] |= 4; celdas[c + N] |= 1; }
  }
  return celdas;
}

export function generarReglas(rng) {
  const mapas = [];
  const pares = new Set();
  for (let i = 0; i < N_MAPAS; i++) {
    let a, b, clave;
    do {
      a = rng.int(N * N); b = rng.int(N * N);
      clave = Math.min(a, b) + '-' + Math.max(a, b);
    } while (a === b || pares.has(clave));
    pares.add(clave);
    mapas.push({ celdas: generarMapa(rng), marcas: [Math.min(a, b), Math.max(a, b)] });
  }
  return { mapas };
}

export function puedeMover(celdas, c, dir) {
  return (celdas[c] & DIRS[dir][2]) !== 0;
}

export function mover(c, dir) {
  const [dx, dy] = DIRS[dir];
  return (Math.floor(c / N) + dy) * N + (c % N) + dx;
}

/** Ruta más corta (lista de direcciones) con BFS. */
export function ruta(celdas, desde, hasta) {
  const prev = new Map([[desde, null]]);
  const cola = [desde];
  while (cola.length) {
    const c = cola.shift();
    if (c === hasta) break;
    for (const d of ['arriba', 'derecha', 'abajo', 'izquierda']) {
      if (!puedeMover(celdas, c, d)) continue;
      const n = mover(c, d);
      if (!prev.has(n)) { prev.set(n, [c, d]); cola.push(n); }
    }
  }
  const pasos = [];
  let c = hasta;
  while (prev.get(c)) { const [p, d] = prev.get(c); pasos.unshift(d); c = p; }
  return pasos;
}

/** Mapas compatibles con las marcas vistas. */
export function mapasCon(reglas, marcas) {
  const m = [Math.min(...marcas), Math.max(...marcas)];
  const r = [];
  reglas.mapas.forEach((x, i) => { if (x.marcas[0] === m[0] && x.marcas[1] === m[1]) r.push(i); });
  return r;
}
