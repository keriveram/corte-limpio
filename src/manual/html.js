// Utilidades para generar HTML del manual como texto (determinista y comprobable con hash).

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Tabla simple: encabezados y filas (celdas ya escapadas o HTML confiable). */
export function tabla(encabezados, filas, clase = '') {
  const th = encabezados.length ? `<thead><tr>${encabezados.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : '';
  return `<table class="tabla ${clase}">${th}<tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/** Lista ordenada de reglas. */
export function listaReglas(items, clase = '') {
  return `<ol class="reglas ${clase}">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
}

/** Primera letra en mayúscula. */
export function capitalizar(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
