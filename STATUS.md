# STATUS
Última actualización: 2026-12-08 04:13 UTC
Fase actual: F1 — Partida mínima jugable
## Hecho
- F0: estructura de carpetas, index.html con portada y elección de rol, .nojekyll, package.json de desarrollo, fuentes OFL (VT323, Courier Prime, Oswald) en assets/fonts con su licencia, primera prueba (node --test).
- F1: PRNG (cyrb128+sfc32, solo enteros), semillas, código de verificación y sus pruebas.
- F1: bordes, condiciones, módulos cables/pulsador/glifos (reglas, manual, vista), generador de bombas, motor de partida (reloj absoluto, errores, capas), persistencia y prueba de equidad.
- F1: interfaz completa (selección, verificación, lectura, desarmador con lienzo pixelado y zoom, indicador con manual navegable, informe, ajustes, cómo jugar), sonidos básicos y ambientes, pruebas de determinismo/persistencia/balance.
## SIGUIENTE PASO EXACTO
Cerrar F1: probar explosión por tiempo y por errores en navegador (scratchpad jugar.cjs), luego empezar F2 con el módulo homofonos (src/modulos/homofonos/).
## Pendiente (en orden)
- F1 — Partida mínima jugable (PRNG, selección, verificación, lectura, temporizador, errores, fin, persistencia, lienzo, bordes, cables/pulsador/glifos, manual, sonidos básicos, pruebas 1–5)
- F2 — homofonos, registro_etapas, laberinto, capas con tornillos, valvula, núcleo, niveles 1–3
- F3 — resistencias, telegrafo, combinacion, condensador, fe de erratas, censura, aceleración, BALANCE.md
- F4 — 9 expedientes
- F5 — pulido de arte y sonido
- F6 — documentación y extras
- F7 — QA final
## Decisiones
- Se trabaja y se hace push directo a main (orden del dueño; GitHub Pages publica desde main).
- Fuente del manual: Courier Prime (OFL). Special Elite se descartó porque su paquete npm trae licencia Apache 2.0, no OFL.
- Fuentes solo con el subconjunto "latin" (incluye á é í ó ú ñ ü ¿ ¡), para pesar menos.
- `npm test` usa `node --test` con descubrimiento automático de `*.test.js`.
- semillaReglas depende de (versión, expediente, edición) y NO del nivel, para que un módulo tenga las mismas reglas en todos los niveles; el código de verificación sí incluye el nivel.
- Alfabeto del código de verificación sin letras que se confunden al dictarlas: ADEFHKMPRTX234679.
- Fuente de píxeles 5×7 propia (src/render/pixelfont.js) para el lienzo, en vez de dibujar texto con fuentes TTF que se ven borrosas a baja resolución.
- Vocales posibles en la serie: A, E, U (sin I ni O para no confundirlas con 1 y 0).
- Pulsador: 'tocar' = soltar antes de 450 ms; el reloj se lee como MM:SS siempre (sin centésimas) para que la regla del dígito sea justa.
- Glifos: 36 símbolos propios en rejilla 12×12; 6 columnas de 7 en el manual; se garantiza que los 4 glifos estén en una sola columna.
- Lienzo: escala entera cuando hay espacio (>=3 px reales por píxel); fraccionaria en pantallas chicas para que la bomba llene la pantalla.
- El Indicador ve un cronómetro de referencia que cuenta hacia arriba desde el fin de la lectura (no conoce el tiempo total de la bomba, que depende de los módulos que salieron).
- La partida del Desarmador y el estado del Indicador se guardan en localStorage; al abrir la página se retoma directamente lo que estaba en curso.
- Instantáneas del manual en tests/instantaneas/manuales.json; en desarrollo se regeneran con CL_ACTUALIZAR_INSTANTANEAS=1 (VERSION_REGLAS sigue en 1 hasta el primer lanzamiento).
## Problemas conocidos
- Ninguno todavía.
