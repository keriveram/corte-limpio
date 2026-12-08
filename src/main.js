// Punto de entrada: carga textos y datos, decide la pantalla inicial y enruta.
import { cargarIdioma, t } from './i18n/i18n.js';
import { montarPortada } from './ui/portada.js';
import { montarRol } from './ui/rol.js';

/**
 * @typedef {Object} App
 * @property {Record<string, any>} estado
 * @property {(pantalla: string, params?: any) => void} ir
 */

const pantallas = {
  portada: montarPortada,
  rol: montarRol,
};

/** @type {App} */
const app = {
  estado: { rol: null },
  limpiar: null,
  ir(nombre, params) {
    const raiz = document.getElementById('app');
    if (typeof app.limpiar === 'function') app.limpiar();
    app.limpiar = null;
    raiz.replaceChildren();
    const montar = pantallas[nombre] || pantallas.portada;
    app.limpiar = montar(raiz, app, params) || null;
    window.scrollTo(0, 0);
  },
};

async function arrancar() {
  await cargarIdioma('es');
  document.title = t('app.titulo');
  app.ir('portada');
}

arrancar();
