// Prueba de humo en un navegador real (Playwright + Chromium): npm run smoke
// Juega partidas completas tocando el lienzo como lo haría una persona (nivel 1 y nivel 3),
// recarga a mitad de partida y abre el manual del Indicador. Si Playwright no está, avisa y sale.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.log('Playwright no está disponible: se omite la prueba de humo (las pruebas de npm test siguen valiendo).');
  process.exit(0);
}

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const servidor = http.createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(RAIZ, ruta.endsWith('/') ? ruta + 'index.html' : ruta);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => servidor.listen(0, r));
const BASE = `http://localhost:${servidor.address().port}/`;

let fallos = 0;
const ok = (cond, msg) => { console.log((cond ? '  ok   ' : '  FALLA ') + msg); if (!cond) fallos++; };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const navegador = await chromium.launch();

async function nuevaPagina(ancho = 360, alto = 740) {
  const p = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
  p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.errores.push(m.text()); });
  return p;
}

/** Punto interno del lienzo → coordenadas de pantalla. */
async function aPantalla(p, ix, iy) {
  return p.evaluate(([ix, iy]) => {
    const c = document.querySelector('canvas.lienzo'); const r = c.getBoundingClientRect();
    return { x: r.left + (ix + 0.5) * r.width / c.width, y: r.top + (iy + 0.5) * r.height / c.height };
  }, [ix, iy]);
}

async function mostrarCara(p, cara) {
  for (let i = 0; i < 4; i++) {
    const v = await p.evaluate(() => window.__escena.vista);
    if (v === cara) return;
    await p.click('[data-accion=girar-der]');
  }
}

async function volver(p) {
  if (await p.isVisible('[data-accion=volver]')) await p.click('[data-accion=volver]');
}

/** Pasos de solución de un módulo (o tapa) usando solo lo visible, calculados en la página. */
async function pasosDe(p, uid) {
  return p.evaluate(async (uid) => {
    const P = await import('./src/core/partida.js');
    const R = await import('./src/modulos/registro.js');
    const a = window.__app.partida;
    const m = a.modulos.find((x) => x.uid === uid) || a.tapas.find((x) => x.uid === uid);
    const def = R.modulo(m.id);
    const vis = def.visible(m.estado);
    if (m.id === 'pulsador') vis.colorTiraReal = m.estado.colorTira; // lo que el Desarmador vería al sostenerlo
    return { resuelto: !!m.estado.resuelto, pasos: m.estado.resuelto ? [] : def.solucionar(vis, P.reglasDe(a).porModulo[m.id], a.bordes, { __recuerdos: () => P.recolectarRecuerdos(a) }) };
  }, uid);
}

async function centroZona(p, uid, zona) {
  return p.evaluate(async ([uid, zona]) => {
    const R = await import('./src/modulos/registro.js');
    const e = window.__escena, a = window.__app.partida;
    const m = a.modulos.find((x) => x.uid === uid) || a.tapas.find((x) => x.uid === uid);
    const zn = R.modulo(m.id).zonas(m.estado).find((z) => z.id === zona);
    const g = e.geomZoom();
    return { x: g.ox + (zn.x + zn.w / 2) * g.z, y: g.oy + (zn.y + zn.h / 2) * g.z };
  }, [uid, zona]);
}

async function relojMuestra(p, digito) {
  return p.evaluate(async (d) => {
    const P = await import('./src/core/partida.js'); const T = await import('./src/core/temporizador.js');
    return T.textoReloj(P.restanteMs(window.__app.partida, Date.now())).includes(String(d));
  }, digito);
}

/** Ejecuta los pasos tocando el lienzo de verdad. */
async function ejecutar(p, uid, pasos) {
  for (let i = 0; i < pasos.length; i++) {
    const paso = pasos[i];
    const c = await centroZona(p, uid, paso.zona);
    const pt = await aPantalla(p, c.x, c.y);
    if (paso.evento.tipo === 'abajo') {
      await espera(Math.min(paso.esperaMs || 60, 8000));
      await p.mouse.move(pt.x, pt.y); await p.mouse.down();
      const sig = pasos[i + 1];
      if (!(sig && sig.evento.tipo === 'arriba' && sig.zona === paso.zona)) { await espera(40); await p.mouse.up(); }
    } else if (paso.evento.tipo === 'arriba') {
      if (paso.relojConDigito != null) { for (let k = 0; k < 120 && !(await relojMuestra(p, paso.relojConDigito)); k++) await espera(100); }
      else await espera(Math.min(paso.esperaMs || 60, 8000));
      await p.mouse.up();
    }
  }
}

async function atenderNeedies(p) {
  const activos = await p.evaluate(() => window.__app.partida.modulos.filter((m) => (m.id === 'valvula' && m.estado.activaHasta > 0) || (m.id === 'condensador' && m.estado.carga > 300)).map((m) => [m.uid, m.cara]));
  for (const [uid, cara] of activos) await resolverModulo(p, uid, cara, true);
}

async function resolverModulo(p, uid, cara, needy = false) {
  await volver(p);
  await mostrarCara(p, cara);
  const slot = await p.evaluate((uid) => {
    const e = window.__escena, a = window.__app.partida; const m = a.modulos.find((x) => x.uid === uid);
    const g = e.geomCara(); const ps = e.posSlot(m.slot);
    return { x: g.ox + (ps.x + 64) * g.s, y: g.oy + (ps.y + 64) * g.s };
  }, uid);
  const pt = await aPantalla(p, slot.x, slot.y);
  await p.mouse.click(pt.x, pt.y);
  await espera(80);
  for (let vuelta = 0; vuelta < (needy ? 1 : 8); vuelta++) {
    const { resuelto, pasos } = await pasosDe(p, uid);
    if (resuelto || !pasos.length) break;
    await ejecutar(p, uid, pasos);
    await espera(60);
  }
  await volver(p);
}

async function quitarTapa(p) {
  await volver(p);
  await p.click('[data-accion=arriba]');
  const uid = await p.evaluate(() => { const a = window.__app.partida; return a.tapas.find((t) => t.capa === a.capaActual)?.uid; });
  const { pasos } = await pasosDe(p, uid);
  await ejecutar(p, uid, pasos);
  await espera(150);
  await volver(p);
}

async function empezarComoDesarmador(p, exp, nivel) {
  await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('cl.ajustes', JSON.stringify({ efectos: true, daltonico: false, tamManual: 17, peligros: false })); });
  await p.reload();
  for (const s of ['[data-accion=empezar]', '[data-rol=desarmador]', `[data-exp="${exp}"]`, `[data-nivel="${nivel}"]`, '[data-accion=continuar]']) await p.click(s);
  const codigo = (await p.getAttribute('[data-codigo]', 'data-codigo')) || '';
  await p.click('[data-accion=coincide]'); await p.click('[data-accion=empezar-lectura]');
  await espera(200);
  ok(await p.evaluate(() => window.__app.partida.fase === 'lectura'), `nivel ${nivel}: fase de lectura con la bomba bloqueada`);
  await p.click('[data-accion=listos]'); await p.click('[data-accion=listos]');
  await espera(150);
  ok(await p.evaluate(() => window.__app.partida.fase === 'desarme'), `nivel ${nivel}: «Estamos listos» arranca el reloj`);
  return codigo.trim();
}

async function jugarCompleto(p, nivel, conRecarga) {
  let recargado = !conRecarga;
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    const st = await p.evaluate(async () => {
      const P = await import('./src/core/partida.js'); const R = await import('./src/modulos/registro.js');
      const a = window.__app.partida;
      if (!a || a.fin) return { fin: a?.fin?.tipo || 'sin-partida' };
      const tapa = a.tapas.find((t) => t.capa === a.capaActual && !t.estado.resuelto && P.capaResuelta(a, t.capa));
      const pend = P.modulosVisibles(a).filter((m) => !m.estado.resuelto && R.modulo(m.id).tipo !== 'needy').map((m) => [m.uid, m.cara, m.id]);
      return { tapa: !!tapa, pend };
    });
    if (st.fin) break;
    await atenderNeedies(p);
    if (st.tapa) { await quitarTapa(p); continue; }
    if (!st.pend.length) { await espera(200); continue; }
    const [uid, cara] = st.pend[0];
    await resolverModulo(p, uid, cara);
    if (!recargado) {
      recargado = true;
      const antes = await p.evaluate(async () => { const P = await import('./src/core/partida.js'); return { ms: P.restanteMs(window.__app.partida, Date.now()), res: window.__app.partida.ordenResueltos.length, sem: window.__app.partida.semillaBomba }; });
      await espera(1200);
      await p.reload(); await espera(500);
      const desp = await p.evaluate(async () => { const P = await import('./src/core/partida.js'); return { ms: P.restanteMs(window.__app.partida, Date.now()), res: window.__app.partida.ordenResueltos.length, sem: window.__app.partida.semillaBomba, fase: window.__app.partida.fase }; });
      ok(desp.sem === antes.sem && desp.res === antes.res && desp.fase === 'desarme', `nivel ${nivel}: recargar vuelve a la misma bomba (${desp.res} módulos resueltos)`);
      ok(desp.ms < antes.ms - 1000, `nivel ${nivel}: el reloj siguió corriendo durante la recarga`);
    }
  }
  const fin = await p.evaluate(() => ({ fin: window.__app.partida?.fin, errores: window.__app.partida?.errores }));
  ok(fin.fin && fin.fin.tipo === 'exito', `nivel ${nivel}: bomba desactivada tocando el lienzo (${fin.errores} errores)`);
  ok(fin.errores === 0, `nivel ${nivel}: sin errores siguiendo el manual`);
  await espera(2200);
  ok(await p.isVisible('[data-accion=nueva-bomba]'), `nivel ${nivel}: aparece el informe con «Nueva bomba»`);
}

try {
  console.log('Desarmador, nivel 1 (expediente 1):');
  const d1 = await nuevaPagina();
  const codigoD = await empezarComoDesarmador(d1, 1, 1);
  await jugarCompleto(d1, 1, true);
  ok(!d1.errores.length, 'nivel 1: sin errores de JavaScript ' + d1.errores.join(' | '));

  console.log('Indicador, nivel 1 (expediente 1):');
  const i1 = await nuevaPagina();
  await i1.goto(BASE + '?rol=indicador&exp=1&niv=1');
  const codigoI = ((await i1.getAttribute('[data-codigo]', 'data-codigo')) || '').trim();
  ok(codigoI && codigoI === codigoD, `el código de verificación coincide en los dos navegadores (${codigoI})`);
  await i1.click('[data-accion=coincide]'); await i1.click('[data-accion=empezar-lectura]');
  ok(await i1.isVisible('#sec-cables') || await i1.isVisible('#sec-general'), 'el manual se abre con sus secciones');
  const anchoOk = await i1.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok(anchoOk, 'el manual no se desborda a lo ancho en 360 px');
  ok(!i1.errores.length, 'Indicador sin errores de JavaScript ' + i1.errores.join(' | '));

  console.log('Desarmador, nivel 3 (expediente 6: capas, válvula y núcleo):');
  const d3 = await nuevaPagina();
  await empezarComoDesarmador(d3, 6, 3);
  await jugarCompleto(d3, 3, false);
  ok(!d3.errores.length, 'nivel 3: sin errores de JavaScript ' + d3.errores.join(' | '));

  console.log('Desarmador, nivel 5 (expediente 8: 3 capas, dos needies, fe de erratas):');
  const d5 = await nuevaPagina();
  await empezarComoDesarmador(d5, 8, 5);
  await jugarCompleto(d5, 5, false);
  ok(!d5.errores.length, 'nivel 5: sin errores de JavaScript ' + d5.errores.join(' | '));
} catch (e) {
  console.error(e); fallos++;
} finally {
  await navegador.close();
  servidor.close();
}
console.log(fallos ? `\n${fallos} comprobaciones fallaron.` : '\nPrueba de humo superada.');
process.exit(fallos ? 1 : 0);
