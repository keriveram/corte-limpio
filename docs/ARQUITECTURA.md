# Arquitectura

Sitio estático sin compilación: `index.html` carga `src/main.js` como módulo ES nativo. Todas las rutas
son relativas (funciona en `https://usuario.github.io/corte-limpio/` y en `localhost`).

## Flujo de datos

```
(VERSION_REGLAS, exp, nivel, edición) ──► semillaReglas ──► reglas de cada módulo ──► manual (HTML)
                                     └──► código de verificación (XX-XX)
semillaBomba (aleatoria, crypto) + reglas ──► partida (JSON) ──► escena (lienzo) + motor (acciones)
```

- `src/core/semillas.js`: `semillaReglas = CL|reglas|v{V}|e{exp}|ed:{edición}` (sin el nivel, para que las
  reglas de un módulo sean iguales en todos los niveles). Cada módulo recibe su propio generador:
  `semilla|mod:{id}`. El nivel aporta `semillaNivel` para la fe de erratas y la censura.
- `src/core/rng.js`: cyrb128 + sfc32, solo enteros. `Rng` ofrece `int`, `rango`, `azar(num, den)`,
  `elegir`, `barajar`, `muestra`, `ponderado` e `hijo(etiqueta)`.
- `src/core/reglas.js`: `construirReglas(exp, nivel, edición)` → `{ids, porModulo, extras}` con caché.
  En niveles 4–5 aplica la fe de erratas: guarda la regla original en `extras.originales` (la que se
  imprime) y deja la corregida en `porModulo` (la que vale).
- `src/core/generador.js`: `generarPartida()` arma bordes, elige módulos dentro del rango de carga,
  reparte capas, caras y ranuras, crea instancias y tapas, y calcula el tiempo.
- `src/core/partida.js`: el motor. `aplicarAccion`, `tick` (needies y tiempo), `registrarError`
  (acelera el reloj), avance de capas, recuerdos para el núcleo, calificación.
- `src/core/temporizador.js`: reloj absoluto con ancla `{anclaReal, anclaRestante, tasaPermil}`; acelerar
  vuelve a anclar el reloj.
- `src/core/persistencia.js`: `localStorage` con prefijo `cl.` y control de versión.

## Contrato de un módulo

Cada módulo es una carpeta en `src/modulos/<id>/` con un `index.js` que exporta por defecto:

| Campo | Qué es |
|---|---|
| `id`, `nombre` | identificador y clave de texto en `modulos.<nombre>` |
| `peso`, `nivelMinimo`, `tipo` | balance; `tipo` es `normal`, `needy`, `final` o `tapa` |
| `clavesRecuerdo` | qué hechos puede preguntar el núcleo |
| `generarReglas(rng, ctx)` | reglas a partir de su semilla (sin azar del navegador) |
| `paginaManual(reglas, ctx)` | HTML de su página; `ctx.filtro` (si viene) cifra párrafos censurados |
| `apendice(reglas, ctx)` | opcional: tablas de referencia al final del manual |
| `generarInstancia(rng, reglas, {bordes, partida})` | estado inicial de una bomba concreta |
| `visible(estado)` | lo que el Desarmador puede ver (lo usa la prueba de equidad) |
| `dibujar(estado, pintor, t, ctx)` / `zonas(estado)` | dibujo en 128×128 y zonas tocables |
| `accion(estado, zona, evento, ctx)` | devuelve `nada`, `ok`, `error`, `resuelto` o `bloqueado` y un sonido |
| `solucionar(visible, reglas, bordes)` | la solución usando solo lo visible: base de las pruebas |
| `recuerdos(estado, rng, reglas)` | preguntas para el núcleo |
| `fesDeErratas(reglas, rng)` | opcional: una corrección para niveles 4–5 |
| `alIniciar`, `alAparecer`, `alCargar`, `tick`, `pitido` | ganchos opcionales |

`src/modulos/registro.js` los importa (una línea por módulo).

## Presentación

- `src/render/lienzo.js`: lienzo de baja resolución escalado con `image-rendering: pixelated`.
- `src/render/pintor.js`: primitivas en enteros, tramado Bayer 4×4 con patrones en caché, fuente 5×7 propia.
- `src/render/escena.js`: caras, zoom, HUD, bloqueo de lectura, peligros, tapa que sube, reflejos.
- `src/render/fondos.js`: capa fija por expediente (cacheada) + detalles animados + pozo de luz.
- `src/render/peligros.js` y `src/render/postproceso.js`: efectos desactivables.
- `src/manual/manual.js`: portada con sello, índice, sección general, módulos, censura, fe de erratas,
  núcleo y apéndice.
- `src/audio/`: sintetizador mínimo (tono, ruido, filtros), catálogo de sonidos y ambientes procedurales.
- `src/ui/`: pantallas HTML; `src/main.js` es el enrutador y lee `?rol=&exp=&niv=&ed=`.

## Pruebas (`npm test`)

| Archivo | Qué comprueba |
|---|---|
| `tests/rng.test.js` | el generador da siempre los mismos valores |
| `tests/determinismo.test.js` | manual y código idénticos dos veces y contra la instantánea; sin azar del navegador ni `sort()` sin comparador |
| `tests/equidad.test.js` | cada módulo se resuelve con solo lo visible en 2.000 bombas × 9 expedientes |
| `tests/partida.test.js` | balance, reloj, persistencia, errores, módulo firma |
| `tests/simulacion.test.js` | partidas completas por nivel, recuerdos coherentes, válvula y condensador |
| `tests/erratas.test.js` | fe de erratas y censura |
