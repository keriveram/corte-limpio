// Informe del incidente (explosión) o informe de desactivación (éxito).
import { t } from '../i18n/i18n.js';
import { el } from './dom.js';
import { textoReloj } from '../core/temporizador.js';
import { calificacion } from '../core/partida.js';
import { modulo } from '../modulos/registro.js';
import { leer, escribir, borrarPartida } from '../core/persistencia.js';

/** Actualiza el récord local (más tiempo restante) y devuelve {record, nuevo}. */
export function registrarRecord(p) {
  const recs = leer('records', {});
  const k = `${p.exp}-${p.nivel}${p.edicion ? '-' + p.edicion : ''}`;
  let nuevo = false;
  if (p.fin.tipo === 'exito' && !p.personalizada && !p.recordContado) {
    p.recordContado = true;
    if (!recs[k] || p.fin.restanteMs > recs[k]) { recs[k] = p.fin.restanteMs; nuevo = true; escribir('records', recs); }
  }
  return { record: recs[k] || null, nuevo };
}

/** @param {HTMLElement} raiz @param {any} app */
export function montarInforme(raiz, app) {
  const p = app.partida;
  if (!p || !p.fin) { app.ir('portada'); return; }
  const exito = p.fin.tipo === 'exito';
  const normales = p.modulos.filter((m) => modulo(m.id).tipo !== 'needy');
  const resueltos = normales.filter((m) => m.estado.resuelto).length;
  const { record, nuevo } = registrarRecord(p);
  const cal = calificacion(p);
  const filas = [
    [t('informe.expediente'), `${p.exp} · ${t('informe.nivel')} ${p.nivel}${p.edicion ? ' · ' + p.edicion : ''}`],
    [t('informe.restante'), textoReloj(p.fin.restanteMs)],
    [t('informe.modulos'), `${resueltos} / ${normales.length}`],
    [t('informe.errores'), `${p.errores} / ${p.maxErrores}`],
  ];
  if (!exito) filas.push([t('informe.causa'), t('informe.causas.' + p.fin.causa)]);
  if (exito && record) filas.push([t('informe.record'), textoReloj(record) + (nuevo ? ' ' + t('informe.nuevo') : '')]);
  filas.push([t('informe.semilla'), p.semillaBomba]);

  const nueva = () => { borrarPartida(); app.nuevaBomba(); };
  const menu = () => { borrarPartida(); app.partida = null; app.ir('portada'); };

  raiz.append(el('main', { class: 'cuarto' }, [
    el('section', { class: 'informe ' + (exito ? 'informe--exito' : 'informe--explosion') }, [
      el('p', { class: 'informe__membrete' }, t(exito ? 'informe.tituloExito' : 'informe.tituloExplosion')),
      exito ? el('p', { class: 'informe__calificacion', 'data-calificacion': cal }, t('informe.cal.' + cal)) : el('p', { class: 'informe__sello' }, t('informe.inutilizable')),
      el('dl', { class: 'informe__datos' }, filas.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])),
      el('p', { class: 'texto-seco' }, t(exito ? 'informe.pieExito' : 'informe.pieExplosion')),
      el('div', { class: 'portada__acciones' }, [
        el('button', { class: 'placa placa--sodio', 'data-accion': 'nueva-bomba', onclick: nueva }, t('informe.nuevaBomba')),
        el('button', { class: 'placa', 'data-accion': 'menu', onclick: menu }, t('app.menu')),
      ]),
    ]),
  ]));
}
