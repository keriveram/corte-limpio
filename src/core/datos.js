// Carga de JSON que funciona igual en el navegador (fetch) y en Node (fs) para las pruebas.

/** @param {URL} url */
export async function cargarJSON(url) {
  if (url.protocol === 'file:') {
    const fs = await import('node:fs/promises');
    return JSON.parse(await fs.readFile(url, 'utf8'));
  }
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error('No se pudo cargar ' + url.pathname);
  return r.json();
}
