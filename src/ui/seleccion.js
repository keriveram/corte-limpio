// Elegir Expediente (1–9), Nivel (1–5), edición personalizada y partida personalizada.
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { normalizarEdicion } from '../core/semillas.js';
import { calcularTiempo, parametrosNivel } from '../core/generador.js';

function minutos(seg) {
  const m = Math.floor(seg / 60), s = seg % 60;
  return s ? `${m}:${String(s).padStart(2, '0')}` : `${m}:00`;
}

/** @param {HTMLElement} raiz @param {any} app */
export function montarSeleccion(raiz, app) {
  const e = app.estado;
  if (!e.exp) e.exp = 1;
  if (!e.nivel) e.nivel = 1;

  const carpetas = el('div', { class: 'carpetas', role: 'radiogroup', 'aria-label': t('seleccion.expediente') });
  const pintarCarpetas = () => {
    carpetas.replaceChildren(...app.datos.expedientes.map((x) => el('button', {
      class: 'carpeta' + (x.numero === e.exp ? ' carpeta--elegida' : ''),
      role: 'radio', 'aria-checked': x.numero === e.exp ? 'true' : 'false',
      'data-exp': x.numero,
      style: `--tinte:${x.paleta.acento}`,
      onclick: () => { e.exp = x.numero; pintarCarpetas(); },
    }, [
      el('span', { class: 'carpeta__pestana' }, String(x.numero).padStart(2, '0')),
      el('strong', { class: 'carpeta__nombre' }, x.nombre),
      el('span', { class: 'carpeta__detalle' }, x.detalle),
    ])));
  };
  pintarCarpetas();

  const descNivel = el('p', { class: 'nivel-desc' });
  const niveles = el('div', { class: 'niveles', role: 'radiogroup', 'aria-label': t('seleccion.nivel') });
  const pintarNiveles = () => {
    niveles.replaceChildren(...[1, 2, 3, 4, 5].map((n) => el('button', {
      class: 'nivel' + (n === e.nivel ? ' nivel--elegido' : ''), role: 'radio', 'aria-checked': n === e.nivel ? 'true' : 'false', 'data-nivel': n,
      onclick: () => { e.nivel = n; pintarNiveles(); },
    }, [el('span', { class: 'nivel__num' }, String(n)), el('span', { class: 'nivel__nombre' }, t('niveles.' + n + '.nombre'))])));
    const p = parametrosNivel(app.datos.dif, e.nivel);
    const cargaTipica = Math.round((p.cargaMin + p.cargaMax) / 2);
    const seg = calcularTiempo(cargaTipica, p, p.capas, p.nucleo);
    descNivel.replaceChildren(
      el('span', {}, t('niveles.' + e.nivel + '.desc')),
      el('span', { class: 'nivel-desc__datos' }, t('seleccion.datosNivel', { modulos: p.modulos, capas: p.capas, errores: p.errores, tiempo: minutos(seg) })),
    );
  };
  pintarNiveles();

  const inEdicion = el('input', { class: 'campo', id: 'edicion', maxlength: '6', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'ABCD', value: e.edicion || '' });
  const inMods = el('input', { class: 'campo campo--num', id: 'p-modulos', type: 'number', min: '1', max: '16', inputmode: 'numeric', value: e.personalizada?.modulos || '' });
  const inMin = el('input', { class: 'campo campo--num', id: 'p-minutos', type: 'number', min: '1', max: '60', inputmode: 'numeric', value: e.personalizada?.segundos ? e.personalizada.segundos / 60 : '' });
  const inErr = el('input', { class: 'campo campo--num', id: 'p-errores', type: 'number', min: '1', max: '9', inputmode: 'numeric', value: e.personalizada?.errores || '' });

  const continuar = () => {
    e.edicion = normalizarEdicion(inEdicion.value);
    const pm = Number(inMods.value) || 0, pt = Number(inMin.value) || 0, pe = Number(inErr.value) || 0;
    e.personalizada = pm || pt || pe ? { modulos: pm || null, segundos: pt ? Math.round(pt * 60) : null, errores: pe || null } : null;
    app.ir('verificacion');
  };

  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'seleccion' }, [
      el('button', { class: 'enlace-seco atras', onclick: () => app.ir('rol') }, '< ' + t('app.atras')),
      el('p', { class: 'etiqueta-rol' }, t('seleccion.eres', { rol: t('rol.' + e.rol) })),
      el('h2', { class: 'titulo-seccion' }, t('seleccion.expediente')),
      el('p', { class: 'texto-seco' }, t('seleccion.mismoExp')),
      carpetas,
      el('h2', { class: 'titulo-seccion' }, t('seleccion.nivel')),
      niveles, descNivel,
      el('details', { class: 'plegable' }, [
        el('summary', {}, t('seleccion.edicion')),
        el('p', { class: 'texto-seco' }, t('seleccion.edicionDesc')),
        el('label', { for: 'edicion', class: 'etiqueta' }, t('seleccion.codigoEdicion')), inEdicion,
      ]),
      e.rol === 'desarmador' ? el('details', { class: 'plegable' }, [
        el('summary', {}, t('seleccion.personalizada')),
        el('p', { class: 'texto-seco' }, t('seleccion.personalizadaDesc')),
        el('div', { class: 'fila-campos' }, [
          el('label', { for: 'p-modulos', class: 'etiqueta' }, [t('seleccion.pModulos'), inMods]),
          el('label', { for: 'p-minutos', class: 'etiqueta' }, [t('seleccion.pMinutos'), inMin]),
          el('label', { for: 'p-errores', class: 'etiqueta' }, [t('seleccion.pErrores'), inErr]),
        ]),
      ]) : null,
      el('button', { class: 'placa placa--sodio', 'data-accion': 'continuar', onclick: continuar }, t('seleccion.continuar')),
    ]),
  ]));
}
