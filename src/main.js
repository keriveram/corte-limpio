// Punto de entrada: carga textos y datos, decide la pantalla inicial y enruta.
import { cargarIdioma, t } from './i18n/i18n.js';
import { cargarJSON } from './core/datos.js';
import { montarPortada } from './ui/portada.js';
import { montarRol } from './ui/rol.js';
import { montarSeleccion } from './ui/seleccion.js';
import { montarVerificacion, montarPreparar } from './ui/verificacion.js';
import { montarDesarmador } from './ui/desarmador.js';
import { montarIndicador } from './ui/indicador.js';
import { montarInforme } from './ui/informe.js';
import { montarAjustes, guardarAjustes } from './ui/ajustes.js';
import { montarComoJugar } from './ui/comojugar.js';
import { generarPartida } from './core/generador.js';
import { iniciarLectura, alCargar } from './core/partida.js';
import { nuevaSemillaBomba, normalizarEdicion } from './core/semillas.js';
import { guardarPartida, cargarPartida, escribir, leer } from './core/persistencia.js';
import { desbloquear } from './audio/sintetizador.js';
import { VERSION_REGLAS, VERSION_APP } from './version.js';

/**
 * @typedef {Object} App
 * @property {Record<string, any>} estado
 * @property {any} datos
 * @property {any} partida
 * @property {(pantalla: string, params?: any) => void} ir
 */

const pantallas = {
  portada: montarPortada,
  rol: montarRol,
  seleccion: montarSeleccion,
  verificacion: montarVerificacion,
  preparar: montarPreparar,
  desarmador: montarDesarmador,
  indicador: montarIndicador,
  informe: montarInforme,
  ajustes: montarAjustes,
  comoJugar: montarComoJugar,
};

/** @type {App & Record<string, any>} */
const app = {
  estado: { rol: null, exp: 1, nivel: 1, edicion: '', personalizada: null },
  datos: null,
  partida: null,
  limpiar: null,
  pantalla: null,
  ir(nombre, params) {
    const raiz = document.getElementById('app');
    if (typeof app.limpiar === 'function') app.limpiar();
    app.limpiar = null;
    raiz.replaceChildren();
    const montar = pantallas[nombre] || pantallas.portada;
    app.pantalla = nombre;
    document.body.dataset.pantalla = nombre;
    app.limpiar = montar(raiz, app, params) || null;
    window.scrollTo(0, 0);
  },
  /** Crea la bomba (Desarmador) o arranca la cuenta del manual (Indicador). */
  empezarLectura() {
    desbloquear();
    const e = app.estado;
    const dif = app.datos.dif.niveles.find((n) => n.nivel === e.nivel);
    if (e.rol === 'desarmador') {
      app.partida = generarPartida({ exp: e.exp, nivel: e.nivel, edicion: e.edicion || '', semillaBomba: nuevaSemillaBomba(), personalizada: e.personalizada, dif: app.datos.dif, firma: app.datos.expedientes.find((x) => x.numero === e.exp)?.moduloFirma || null });
      iniciarLectura(app.partida, Date.now());
      guardarPartida(app.partida);
      app.ir('desarmador');
    } else {
      escribir('indicador', { exp: e.exp, nivel: e.nivel, edicion: e.edicion || '', lecturaFin: Date.now() + dif.lecturaSeg * 1000, ref: { ajuste: 0, pausaEn: null, oculto: false } });
      app.ir('indicador');
    }
  },
  /** Misma selección, bomba nueva: vuelve a la cuenta de la lectura. */
  nuevaBomba() {
    if (app.partida) {
      app.estado.exp = app.partida.exp; app.estado.nivel = app.partida.nivel;
      app.estado.edicion = app.partida.edicion; app.estado.personalizada = app.partida.personalizada;
    }
    app.partida = null;
    app.estado.rol = 'desarmador';
    app.ir('preparar');
  },
};

async function cargarDatos() {
  const base = new URL('../data/', import.meta.url);
  const [dif, indice] = await Promise.all([
    cargarJSON(new URL('dificultades.json', base)),
    cargarJSON(new URL('expedientes/indice.json', base)),
  ]);
  const expedientes = await Promise.all(indice.expedientes.map((f) => cargarJSON(new URL('expedientes/' + f, base))));
  expedientes.sort((a, b) => a.numero - b.numero);
  return { dif, expedientes };
}

/** Lee ?rol=indicador&exp=4&niv=3&ed=XXXX */
function leerParametros() {
  const q = new URLSearchParams(location.search);
  const exp = Number(q.get('exp')), niv = Number(q.get('niv'));
  if (!q.get('rol') && !exp) return false;
  const rol = q.get('rol') === 'desarmador' ? 'desarmador' : 'indicador';
  app.estado.rol = rol;
  if (exp >= 1 && exp <= 9) app.estado.exp = exp;
  if (niv >= 1 && niv <= 5) app.estado.nivel = niv;
  app.estado.edicion = normalizarEdicion(q.get('ed') || '');
  return exp >= 1 && niv >= 1;
}

async function arrancar() {
  const raiz = document.getElementById('app');
  try {
    await cargarIdioma('es');
    document.title = t('app.titulo');
    app.datos = await cargarDatos();
  } catch (err) {
    raiz.textContent = 'Error al cargar: ' + err.message;
    return;
  }
  guardarAjustes();
  document.addEventListener('pointerdown', () => desbloquear(), { once: true });

  // ¿Hay una partida activa? (recarga accidental del Desarmador)
  const guardada = cargarPartida();
  if (guardada) {
    app.partida = guardada;
    app.estado = { rol: 'desarmador', exp: guardada.exp, nivel: guardada.nivel, edicion: guardada.edicion, personalizada: guardada.personalizada };
    alCargar(guardada, Date.now());
    guardarPartida(guardada);
    app.ir(guardada.fin ? 'informe' : 'desarmador');
    return;
  }
  const conParams = leerParametros();
  const ind = leer('indicador', null);
  const reciente = ind && ind.lecturaFin > Date.now() - 3 * 3600 * 1000;
  const coincide = ind && ind.exp === app.estado.exp && ind.nivel === app.estado.nivel && ind.edicion === (app.estado.edicion || '');
  if (reciente && (!conParams || coincide)) {
    app.estado = { ...app.estado, rol: 'indicador', exp: ind.exp, nivel: ind.nivel, edicion: ind.edicion };
    app.ir('indicador');
    return;
  }
  if (conParams) { app.ir('verificacion'); return; }
  app.ir('portada');
}

window.__app = app; // depuración y pruebas de humo
arrancar();

// Sin conexión: service worker con caché por versión (red primero; ver sw.js).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js?v=' + VERSION_REGLAS + '-' + VERSION_APP).catch(() => {});
}
