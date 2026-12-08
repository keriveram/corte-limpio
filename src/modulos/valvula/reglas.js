// Válvula (needy): cada cierto tiempo muestra un código; el manual dice qué pregunta de sí/no responder.
import { condicionAleatoria, evaluar } from '../../core/condiciones.js';

export const LETRAS_COD = 'ADFHKMPRTX';
export const ACTIVA_MS = 35000;
export const PRIMERA_MS = 50000;

export function generarReglas(rng) {
  const codigos = new Set();
  const preguntas = [];
  const vistas = new Set();
  while (preguntas.length < 12) {
    const codigo = rng.elegir(LETRAS_COD.split('')) + rng.rango(1, 9);
    if (codigos.has(codigo)) continue;
    const cond = condicionAleatoria(rng);
    const k = JSON.stringify(cond);
    if (vistas.has(k)) continue;
    codigos.add(codigo); vistas.add(k);
    preguntas.push({ codigo, cond });
  }
  preguntas.sort((a, b) => (a.codigo < b.codigo ? -1 : a.codigo > b.codigo ? 1 : 0));
  return { preguntas };
}

export function respuesta(reglas, codigo, bordes) {
  const q = reglas.preguntas.find((x) => x.codigo === codigo);
  return evaluar(q.cond, bordes) ? 'si' : 'no';
}
