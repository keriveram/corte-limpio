// Ayuda mínima para crear nodos sin innerHTML con datos del usuario.

/**
 * @param {string} etiqueta
 * @param {Record<string, any>} [attrs]
 * @param {Array<Node|string>|Node|string} [hijos]
 */
export function el(etiqueta, attrs = {}, hijos = []) {
  const n = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  const lista = Array.isArray(hijos) ? hijos : [hijos];
  for (const h of lista) if (h != null && h !== false) n.append(h);
  return n;
}
