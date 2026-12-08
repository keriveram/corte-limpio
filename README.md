# Corte Limpio

Juego cooperativo de desactivar bombas para dos personas en una llamada: una desarma, la otra lee el manual.

**Jugar: https://keriveram.github.io/corte-limpio/**

<p>
<img src="docs/img/portada.png" width="180" alt="Portada">
<img src="docs/img/bomba.png" width="180" alt="La bomba vista por el Desarmador">
<img src="docs/img/modulo.png" width="180" alt="Un módulo ampliado: el telégrafo">
<img src="docs/img/manual.png" width="180" alt="El manual del Indicador">
</p>

## Cómo se juega (en 5 líneas)

1. Dos personas en una llamada de voz abren el mismo enlace, cada una en su dispositivo.
2. Una elige **Desarmador** (ve la bomba y el reloj); la otra, **Indicador** (tiene el manual, nunca ve la bomba).
3. Las dos eligen el mismo **expediente** (1–9) y **nivel** (1–5) y comprueban en voz alta el **código de verificación**.
4. Tienen **2:00 de lectura** con el reloj detenido; después, el Desarmador describe, el Indicador busca la regla y el Desarmador actúa.
5. Si el reloj llega a 0:00 o se acumulan demasiados errores, la bomba explota. No hay segunda oportunidad con la misma bomba.

La guía completa para jugadores está en [GUIA_DE_USUARIO.md](GUIA_DE_USUARIO.md) y dentro del juego, en *Cómo jugar*.

## Por qué no necesita servidor

- El **manual** se genera solo a partir de `(versión de reglas, expediente, nivel, edición)`. Dos navegadores con la misma elección producen exactamente el mismo manual.
- La **bomba** sale de una semilla aleatoria nueva en cada partida, pero obedece a las reglas de ese manual. El Indicador no necesita saber qué bomba salió.
- El **código de verificación** (por ejemplo `F6-7X`) se deriva de los mismos datos que el manual. Si coincide en voz alta, los dos tienen manual y bomba compatibles.
- La partida en curso se guarda en el navegador: recargar no la reinicia ni detiene el reloj.

No hay backend, CDN, analíticas ni dependencias en tiempo de ejecución: es un sitio estático con módulos ES nativos.

## Estructura del proyecto

```
index.html            punto de entrada (GitHub Pages publica desde main)
src/
  main.js             enrutador de pantallas y carga de datos
  version.js          VERSION_REGLAS (súbala si cambia una regla)
  core/               PRNG propio, semillas, bordes, condiciones, reglas, generador, partida, persistencia
  modulos/            un directorio por módulo + registro.js (agregar un módulo = una línea)
  manual/             generación del manual (HTML) y sus estilos de fotocopia
  render/             lienzo de baja resolución, pintor de píxeles, escena, fondos, peligros, postproceso
  audio/              síntesis Web Audio: sonidos y ambientes (sin archivos)
  ui/                 pantallas HTML (portada, rol, selección, verificación, juego, informe, ajustes)
  i18n/es.json        todos los textos en español
data/
  dificultades.json   balance de los 5 niveles
  expedientes/        un JSON por escenario
assets/fonts/         fuentes SIL OFL con su licencia
tests/                pruebas con node --test (determinismo, equidad, balance, persistencia, simulación)
docs/                 diseño, arquitectura, balance, guías para extender y ruta de lanzamiento
```

## Pruebas

Requiere Node 20 o superior. No hay dependencias que instalar.

```bash
npm test
```

Variables útiles: `CL_BOMBAS=5000` (bombas por módulo en la prueba de equidad), `CL_PARTIDAS=200` (partidas simuladas por nivel) y `CL_ACTUALIZAR_INSTANTANEAS=1` (regenera la instantánea del manual después de un cambio de reglas intencional; suba también `VERSION_REGLAS`).

Para probar en local:

```bash
npm run servir
```

y abra `http://localhost:8080/`.

## Extender el juego

- [Agregar un módulo](docs/AGREGAR_MODULO.md)
- [Agregar un expediente](docs/AGREGAR_EXPEDIENTE.md)
- [Arquitectura](docs/ARQUITECTURA.md) · [Diseño](docs/DISENO.md) · [Balance](docs/BALANCE.md)
- [Ruta de lanzamiento](docs/RUTA_LANZAMIENTO.md)

## Hoja de ruta

- Probar con grupos reales y recalibrar tiempos (ver `docs/BALANCE.md`).
- Módulos deseables: cifrado con disco, osciloscopio, secuencia de luces.
- Modo sin conexión (PWA) con caché versionada por `VERSION_REGLAS`.
- Otros idiomas (todos los textos ya viven en `src/i18n/`).

## Créditos

Ver [CREDITOS.md](CREDITOS.md).

Todos los derechos reservados — © Orizo. Las fuentes conservan su licencia SIL OFL (ver `assets/fonts/`).
