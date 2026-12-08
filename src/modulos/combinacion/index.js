// Módulo Cerradura de rodillos: descartar palabras de la lista a partir de las letras dictadas.
import { generarReglas, invertida, aFormar, candidatas, LETRAS, POR_RODILLO } from './reglas.js';
import { paginaManual } from './manual.js';
import { dibujar, zonas } from './vista.js';
import { opcionesCon } from '../comun.js';

export default {
  id: 'combinacion', nombre: 'combinacion', peso: 2, nivelMinimo: 3, tipo: 'normal',
  clavesRecuerdo: ['combinacion.palabra'],
  generarReglas,
  paginaManual,
  generarInstancia(rng, reglas, bomba) {
    const inv = invertida(reglas, bomba.bordes);
    for (let intento = 0; intento < 300; intento++) {
      const palabra = rng.elegir(reglas.lista);
      const w = aFormar(palabra, inv);
      const otras = reglas.lista.filter((p) => p !== palabra).map((p) => aFormar(p, inv));
      // Cada rodillo: la letra buena, letras de otras palabras en esa posición (para confundir) y relleno.
      const rodillos = [];
      for (let i = 0; i < 5; i++) {
        const set = [w[i]];
        for (const o of rng.barajar(otras)) { if (set.length >= 4) break; if (!set.includes(o[i])) set.push(o[i]); }
        while (set.length < POR_RODILLO) { const l = rng.elegir(LETRAS.split('')); if (!set.includes(l)) set.push(l); }
        rodillos.push(rng.barajar(set));
      }
      if (candidatas(reglas, rodillos, bomba.bordes).length !== 1) continue;
      const pos = rodillos.map(() => rng.int(POR_RODILLO));
      if (rodillos.every((r, i) => r[pos[i]] === w[i])) continue; // que no empiece ya abierta
      return { rodillos, pos, palabra, apretado: null, resuelto: false, errorEn: 0 };
    }
    throw new Error('No se pudo generar una cerradura con solución única');
  },
  visible(estado) { return { rodillos: estado.rodillos.map((r) => r.slice()), pos: estado.pos.slice() }; },
  dibujar,
  zonas,
  alCargar(estado) { estado.apretado = null; },
  accion(estado, idZona, evento, ctx) {
    if (estado.resuelto) return { estado, resultado: 'nada' };
    if (evento.tipo !== 'abajo') { estado.apretado = null; return { estado, resultado: 'nada' }; }
    estado.apretado = idZona;
    if (idZona !== 'abrir') {
      const i = Number(idZona.slice(1));
      const d = idZona[0] === 'a' ? POR_RODILLO - 1 : 1;
      estado.pos[i] = (estado.pos[i] + d) % POR_RODILLO;
      return { estado, resultado: 'nada', sonido: 'tecla' };
    }
    const formada = estado.rodillos.map((r, i) => r[estado.pos[i]]).join('');
    const inv = invertida(ctx.reglas, ctx.bordes);
    const unica = candidatas(ctx.reglas, estado.rodillos, ctx.bordes)[0];
    return { estado, resultado: formada === aFormar(unica, inv) ? 'resuelto' : 'error', sonido: 'rele' };
  },
  solucionar(visible, reglas, bordes) {
    const [p] = candidatas(reglas, visible.rodillos, bordes);
    const w = aFormar(p, invertida(reglas, bordes));
    const pasos = [];
    visible.rodillos.forEach((r, i) => {
      const n = (r.indexOf(w[i]) - visible.pos[i] + POR_RODILLO) % POR_RODILLO;
      for (let k = 0; k < n; k++) pasos.push({ zona: 'b' + i, evento: { tipo: 'abajo' }, esperaMs: 150 }, { zona: 'b' + i, evento: { tipo: 'arriba' }, esperaMs: 100 });
    });
    pasos.push({ zona: 'abrir', evento: { tipo: 'abajo' } });
    return pasos;
  },
  recuerdos(estado, rng, reglas) {
    const universo = reglas ? reglas.lista : PALABRAS_RESERVA;
    return [{ clave: 'combinacion.palabra', respuesta: estado.palabra, opciones: opcionesCon(estado.palabra, universo, rng) }];
  },
};

const PALABRAS_RESERVA = ['ACERO', 'BARCO', 'CLAVO', 'FUEGO', 'MOTOR'];
