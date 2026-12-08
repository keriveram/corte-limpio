# STATUS
Última actualización: 2026-12-08 03:52 UTC
Fase actual: F0 — Esqueleto
## Hecho
- F0: estructura de carpetas, index.html con portada y elección de rol, .nojekyll, package.json de desarrollo, fuentes OFL (VT323, Courier Prime, Oswald) en assets/fonts con su licencia, primera prueba (node --test).
## SIGUIENTE PASO EXACTO
Empezar F1: escribir src/core/rng.js (cyrb128 + sfc32 + clase Rng con enteros), src/core/semillas.js y src/core/verificacion.js, con sus pruebas en tests/rng.test.js.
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
## Problemas conocidos
- Ninguno todavía.
