# Ruta de lanzamiento

Estado actual: sitio estático en GitHub Pages, sin servidor ni dependencias en tiempo de ejecución.

## Antes de cualquier lanzamiento

- **Licencia y marca.** Hoy el repositorio dice "Todos los derechos reservados — © Orizo". Decida la
  licencia del código y del contenido, y busque si "Corte Limpio" está registrado como marca de juego.
  Las fuentes son SIL OFL: se pueden distribuir junto al juego con su `OFL.txt`.
- **Pruebas con personas.** Recalibre `data/dificultades.json` según `docs/BALANCE.md`.
- **Accesibilidad.** Revisar lectores de pantalla en las pantallas HTML (el lienzo no es accesible por
  naturaleza; el manual sí).

## itch.io (web)

1. Comprima la carpeta del sitio (sin `tests/`, `docs/` ni `.git`): `index.html`, `src/`, `data/`, `assets/`.
2. Súbalo como proyecto HTML con "This file will be played in the browser" y un tamaño de ventana
   vertical (por ejemplo 420×800) o con pantalla completa habilitada.
3. Todas las rutas son relativas, así que funciona dentro del iframe de itch.io.

## Escritorio (Tauri o Electron)

- Tauri es más liviano: apunte su `distDir` a la carpeta del sitio. No hay nada que compilar.
- `localStorage`, Web Audio y Wake Lock funcionan en ambos (Wake Lock puede requerir un permiso).

## Móvil (PWA o Capacitor)

- **PWA:** agregar `manifest.webmanifest` y un service worker con caché **versionada por
  `VERSION_REGLAS`** (si no, un jugador con caché vieja tendría otro manual y el código de verificación
  no coincidiría, que es justamente la alarma para esto).
- **Capacitor:** envolver la carpeta del sitio; agregar mantener la pantalla encendida nativo.

## Modo en línea opcional (futuro)

Sin romper el modo sin red:
- Un servidor de "salas" que solo comparta `(exp, nivel, edición)` y el instante de inicio para
  sincronizar el cronómetro del Indicador. La bomba y el manual se siguen generando en cada navegador.
- Opcional: reflejar errores y capas al Indicador. Nunca mostrar la bomba al Indicador.

## Puntos de extensión

- **Módulos:** `docs/AGREGAR_MODULO.md` (una carpeta y una línea en el registro).
- **Expedientes:** `docs/AGREGAR_EXPEDIENTE.md` (un JSON y, si se quiere, un fondo).
- **Idiomas:** todos los textos en `src/i18n/es.json`; agregar `en.json` y elegir el diccionario en
  `src/main.js`. Ojo: los homófonos y las palabras del telégrafo y de los rodillos son del español y
  necesitarían listas propias por idioma (y su propia `VERSION_REGLAS`).
- **Modos:** partida personalizada (ya existe), modo práctica sin reloj, desafío diario con
  `semillaBomba` derivada de la fecha.
