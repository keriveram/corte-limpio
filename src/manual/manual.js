// Construye el manual del Indicador como HTML (texto), solo a partir de (versión, expediente, nivel, edición).
import { t, tr } from '../i18n/i18n.js';
import { construirReglas } from '../core/reglas.js';
import { codigoVerificacion } from '../core/verificacion.js';
import { MODULOS } from '../modulos/registro.js';
import { Rng, cyrb128 } from '../core/rng.js';
import { PUERTOS, INDICADORES, FABRICANTES, VOCALES_SERIE } from '../core/bordes.js';
import { puertoSVG, figuraSVG } from './figuras.js';
import { esc } from './html.js';
import { VERSION_REGLAS } from '../version.js';

/** Encabezado de sección según el tono del expediente (notaría: artículos; barco: averías...). */
function rotulo(tono, n) {
  const k = tr('manual.rotulos.' + tono) ? 'manual.rotulos.' + tono : 'manual.rotulos.seco';
  return t(k, { n });
}

/** Desvío determinista en [-1, 1] para trazos "a mano". */
function crearJitter(semilla) {
  return (i) => {
    const h = cyrb128(semilla + '|j' + i)[0];
    return ((h % 2001) - 1000) / 1000;
  };
}

/**
 * @param {number} exp @param {number} nivel @param {string} edicion
 * @param {any} expData  JSON del expediente
 * @returns {{html: string, secciones: Array<{id:string, titulo:string}>, codigo: string}}
 */
export function generarManual(exp, nivel, edicion, expData) {
  const reglas = construirReglas(exp, nivel, edicion);
  const codigo = codigoVerificacion(exp, nivel, edicion);
  const rng = new Rng(reglas.semilla + '|manual');
  const tono = expData?.manual?.tono || 'seco';
  const jitter = crearJitter(reglas.semilla);
  const secciones = [];
  const partes = [];
  let n = 0;

  // ---- Portada
  const meses = tr('manual.meses');
  const fecha = t('manual.fecha', { dia: rng.rango(1, 28), mes: meses[rng.int(12)], anio: rng.rango(1979, 1994) });
  const avisos = tr('manual.avisos');
  const aviso = avisos[rng.int(avisos.length)];
  const giro = (rng.int(9) - 4);
  partes.push(`<section class="hoja portada-manual" id="sec-portada">
<div class="membrete">${esc(expData?.manual?.membrete || t('manual.membrete'))}</div>
<h1 class="titulo-manual">${t('manual.titulo')}</h1>
<p class="subtitulo-manual">${t('manual.expediente', { n: exp })} — ${esc(expData?.nombre || '')}</p>
<dl class="ficha">
<dt>${t('manual.nivel')}</dt><dd>${nivel} · ${t('niveles.' + nivel + '.nombre')}</dd>
<dt>${t('manual.edicion')}</dt><dd>${edicion ? esc(edicion) : t('manual.edicionEstandar')}</dd>
<dt>${t('manual.fechaRotulo')}</dt><dd>${fecha}</dd>
<dt>${t('manual.reglas')}</dt><dd>v${VERSION_REGLAS}</dd>
</dl>
<div class="sello-verif" style="--giro:${giro}deg"><span>${t('manual.selloVerif')}</span><strong data-codigo>${codigo}</strong></div>
<p class="sello-confidencial">${t('manual.confidencial')}</p>
<p class="aviso-legal">${esc(aviso)}</p>
<p class="instruccion-sello">${t('manual.instruccionSello')}</p>
</section>`);

  // ---- Sección general
  n++;
  secciones.push({ id: 'sec-general', titulo: t('manual.general.titulo') });
  const puertos = PUERTOS.map((p) => `<figure class="item-figura">${puertoSVG(p)}<figcaption>${t('puertos.' + p)}</figcaption></figure>`).join('');
  const fabs = FABRICANTES.map((f) => `<figure class="item-figura">${figuraSVG(f.figura)}<figcaption>${t('fabricantes.' + f.id + '.nombre')}<br><small>${t('fabricantes.' + f.id + '.figura')}, ${t('manual.general.lados', { n: f.lados })}</small></figcaption></figure>`).join('');
  partes.push(`<section class="hoja" id="sec-general">
<h2><span class="rotulo">${rotulo(tono, n)}</span> ${t('manual.general.titulo')}</h2>
<p>${t('manual.general.intro')}</p>
<h3>${t('manual.general.caras')}</h3><p>${t('manual.general.carasTxt')}</p>
<h3>${t('manual.general.serie')}</h3><p>${t('manual.general.serieTxt', { vocales: VOCALES_SERIE.split('').join(', ') })}</p>
<h3>${t('manual.general.pilas')}</h3><p>${t('manual.general.pilasTxt')}</p>
<h3>${t('manual.general.puertos')}</h3><div class="galeria">${puertos}</div>
<h3>${t('manual.general.indicadores')}</h3><p>${t('manual.general.indicadoresTxt', { lista: INDICADORES.join(', ') })}</p>
<h3>${t('manual.general.fabricante')}</h3><p>${t('manual.general.fabricanteTxt')}</p><div class="galeria">${fabs}</div>
<h3>${t('manual.general.errores')}</h3><p>${t('manual.general.erroresTxt')}</p>
<h3>${t('manual.general.capas')}</h3><p>${t('manual.general.capasTxt')}</p>
</section>`);

  // ---- Módulos del nivel (en el orden del registro)
  const ctxManual = { jitter, nivel, tono, extras: reglas.extras, reglasNivel: reglas };
  for (const def of MODULOS) {
    if (!reglas.ids.includes(def.id) || def.id === 'nucleo') continue;
    n++;
    const id = 'sec-' + def.id;
    const titulo = t('modulos.' + def.nombre);
    secciones.push({ id, titulo });
    const filtro = reglas.extras.filtros?.[def.id];
    const cuerpo = def.paginaManual(reglas.porModulo[def.id], { ...ctxManual, filtro });
    partes.push(`<section class="hoja" id="${id}"><h2><span class="rotulo">${rotulo(tono, n)}</span> ${titulo}</h2>${cuerpo}</section>`);
  }

  // ---- Páginas propias del nivel (fe de erratas, censura) y núcleo, si existen.
  for (const pag of reglas.extras.paginas || []) {
    n++;
    secciones.push({ id: pag.id, titulo: pag.titulo });
    partes.push(`<section class="hoja ${pag.clase || ''}" id="${pag.id}"><h2><span class="rotulo">${rotulo(tono, n)}</span> ${pag.titulo}</h2>${pag.html}</section>`);
  }
  const nucleo = MODULOS.find((m) => m.id === 'nucleo');
  if (nucleo && reglas.ids.includes('nucleo')) {
    n++;
    secciones.push({ id: 'sec-nucleo', titulo: t('modulos.nucleo') });
    partes.push(`<section class="hoja" id="sec-nucleo"><h2><span class="rotulo">${rotulo(tono, n)}</span> ${t('modulos.nucleo')}</h2>${nucleo.paginaManual(reglas.porModulo.nucleo, { ...ctxManual, ids: reglas.ids })}</section>`);
  }

  // ---- Apéndice
  secciones.push({ id: 'sec-apendice', titulo: t('manual.apendice.titulo') });
  const apendices = MODULOS.filter((m) => reglas.ids.includes(m.id) && m.apendice).map((m) => m.apendice(reglas.porModulo[m.id], ctxManual)).join('');
  partes.push(`<section class="hoja" id="sec-apendice"><h2>${t('manual.apendice.titulo')}</h2>${apendices || `<p>${t('manual.apendice.vacio')}</p>`}<p class="pie-manual">${t('manual.pie', { codigo })}</p></section>`);

  // ---- Índice (va después de la portada)
  const indice = `<nav class="hoja indice" id="sec-indice"><h2>${t('manual.indice')}</h2><ol>${secciones.map((s) => `<li><a href="#${s.id}" data-ir="${s.id}">${s.titulo}</a></li>`).join('')}</ol></nav>`;
  partes.splice(1, 0, indice);

  return { html: partes.join('\n'), secciones, codigo };
}
