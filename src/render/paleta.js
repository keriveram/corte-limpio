// Paleta limitada. Los colores "semánticos" (cables, botones) son fijos para que se puedan nombrar;
// los del entorno (metal, mesa, luz) cambian por expediente.

export const SEMANTICOS = {
  rojo: '#b8312a', azul: '#3462b0', amarillo: '#d9b23a', blanco: '#dcd8cb', negro: '#1d1c1a', verde: '#4e8f3a',
  naranja: '#cf6b25', cobre: '#c98a4a', morado: '#6e3f8f', cafe: '#6b4226', gris: '#7d7a72', dorado: '#b8963a', plateado: '#a9aaa6',
  ledApagado: '#2b201a', ledRojo: '#ee4a2e', ledVerde: '#7be052', ledAmbar: '#f0b040',
  pantalla: '#0d170b', pantallaTexto: '#9be870', pantallaTenue: '#2f5224',
  papel: '#cfc6a8', tinta: '#24201a',
};

export const ENTORNO_BASE = {
  fondo: '#0a0907', mesa: '#2a2118', mesaClara: '#3b2f22', mesaOscura: '#16110c',
  metal: '#4d493f', metalClaro: '#6f6a5a', metalOscuro: '#2b2822', sombra: '#121110',
  plastico: '#2f2c27', plasticoClaro: '#47433b', luz: '#efe3c0', acento: '#d8a03a',
};

/** Paleta activa (se mezcla con la del expediente). */
export const PALETA = { ...SEMANTICOS, ...ENTORNO_BASE };

/** @param {Record<string,string>} [entorno] */
export function aplicarPaleta(entorno) {
  Object.assign(PALETA, ENTORNO_BASE, entorno || {}, SEMANTICOS);
}

/** Color por nombre o literal '#rrggbb'. */
export function color(nombre) {
  return nombre && nombre[0] === '#' ? nombre : (PALETA[nombre] || '#ff00ff');
}

/** Mezcla dos colores hex con proporción entera n/d (para luces y sombras escalonadas). */
export function mezclar(a, b, n, d) {
  const pa = parseInt(color(a).slice(1), 16), pb = parseInt(color(b).slice(1), 16);
  const ch = (s) => {
    const x = (pa >> s) & 255, y = (pb >> s) & 255;
    return Math.round(x + ((y - x) * n) / d);
  };
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}
