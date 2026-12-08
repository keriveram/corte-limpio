# PROMPT MAESTRO — Juego cooperativo de desactivar bombas (título provisional: **CORTE LIMPIO**)

Eres el único desarrollador de este proyecto. El dueño (Orizo, estudiante de Física de la UNAL, Bogotá) **no va a estar disponible** mientras trabajas: no le hagas preguntas. Cuando algo sea ambiguo, decide lo más razonable, anótalo en `STATUS.md` → sección *Decisiones* y sigue. Trabaja de principio a fin siguiendo las fases de la sección 14 **en orden estricto**: primero algo jugable, después todo lo demás.

Repositorio: `corte-limpio` (público). Rama de trabajo: **`main`**. Haz push directamente a `main`, porque GitHub Pages publica el sitio desde ahí.
URL final del juego: **https://keriveram.github.io/corte-limpio/**

---

## 0. QUÉ ES EL JUEGO (resumen en un párrafo)

Es un juego cooperativo asimétrico para dos personas **en una llamada de voz**. Las dos abren el mismo link. Una elige ser **Desarmador**: ve la bomba, la manipula y es la única que tiene el cronómetro. La otra elige ser **Indicador**: tiene el manual de desactivación, pero nunca ve la bomba. Solo pueden comunicarse hablando. Antes de empezar, las dos eligen el mismo **Expediente** (del 1 al 9) y el mismo **Nivel** de dificultad (del 1 al 5). Con eso, el manual y la bomba quedan compatibles **sin servidor y sin conexión entre los dos navegadores**. Hay una **fase de lectura de 2:00** antes de que arranque el reloj. La bomba se desarma **por capas**, hay módulos con **acertijos**, y al final hay un **núcleo** que pregunta por cosas que pasaron antes en la misma partida. Si el tiempo llega a 0:00 o se acumulan demasiados errores, la bomba explota y esa partida queda inutilizable: hay que empezar una nueva. La estética es sucia, oscura y de baja resolución, en la línea de *Buckshot Roulette*, y el manual parece una fotocopia de un manual técnico de verdad.

---

## 1. REGLAS DE TRABAJO

1. **No preguntes nada.** Decide y registra en `STATUS.md` → *Decisiones* (una línea por decisión, con su porqué).
2. **Siempre debe haber una versión jugable en `main`.** Nunca hagas push de algo que no arranca. Antes de cada push corre `node --test` (y el smoke test, si existe). Si una función queda a medias, déjala detrás de una bandera en `src/config.js` y desactivada.
3. **Originalidad obligatoria.** Puedes inspirarte en las mecánicas genéricas del género (cables, botones, laberintos, Morse), pero **ninguna regla, tabla, texto, símbolo, nombre ni diseño puede copiarse** de *Keep Talking and Nobody Explodes* ni de otro juego. No uses esos nombres comerciales dentro del juego. Todas las tablas y reglas son inventadas y se generan desde una semilla (sección 4.2).
4. **Nada de recursos de terceros con derechos.** Los sonidos se sintetizan en código con Web Audio, los gráficos se dibujan en código y las fuentes son de licencia OFL, empaquetadas en el repo con su licencia (sección 8.4).
5. **Usa subagentes** solo para tareas paralelizables y bien acotadas, por ejemplo escribir el manual de un módulo ya diseñado, o los tests de un módulo. La arquitectura y el núcleo los haces tú.
6. **Idioma:** el juego, el manual y la documentación para jugadores van en español (de Colombia, neutro y sin regionalismos forzados). Los comentarios del código y la documentación técnica pueden ir en español también. Todos los textos de la interfaz van en `src/i18n/es.json` para poder traducir después.

---

## 2. PROTOCOLO DE AUTOGUARDADO Y REANUDACIÓN (obligatorio)

Tu sesión puede cortarse en cualquier momento por límite de uso. Otra sesión (una tarea programada) retomará desde lo que haya en GitHub. Por eso:

- **Commit + push a `main` después de cada subtarea terminada, y como mínimo cada 20 minutos de trabajo**, aunque sea un avance parcial que todavía no esté activado.
- Mensajes de commit claros en español: `F2: módulo homófonos + tests`.
- **`STATUS.md` se actualiza en cada commit** con este formato exacto:

```
# STATUS
Última actualización: <fecha y hora UTC>
Fase actual: F<n> — <nombre>
## Hecho
- ...
## SIGUIENTE PASO EXACTO
<una instrucción concreta que otra sesión pueda ejecutar sin contexto>
## Pendiente (en orden)
- ...
## Decisiones
- ...
## Problemas conocidos
- ...
```

- **Si eres una sesión que reanuda:** `git checkout main && git pull`. Mira la hora del último commit (`git log -1 --format=%cI`). Si tiene **menos de 45 minutos**, otra sesión probablemente sigue trabajando: no hagas nada y termina. Si no, lee este archivo y `STATUS.md` y continúa exactamente en *SIGUIENTE PASO EXACTO*.
- Al terminar todas las fases (o si sientes que el contexto se está llenando), escribe o actualiza `LEEME_MAÑANA.md` (sección 13.4) antes de parar.

---

## 3. RESTRICCIONES TÉCNICAS

- **Sitio 100 % estático** servido por GitHub Pages desde `main` / raíz. **Sin backend, sin base de datos, sin WebSockets, sin servicios de terceros, sin CDN.** Todo lo que se cargue vive en el repo.
- **Sin paso de compilación para publicar.** HTML + CSS + JavaScript moderno con **módulos ES nativos** (`<script type="module">`). Tipos con JSDoc. Puede haber `package.json` **solo para desarrollo** (tests, lint), pero el sitio debe funcionar tal cual está en el repo.
- Archivo `.nojekyll` en la raíz. **Rutas siempre relativas** (el sitio vive en `/corte-limpio/`, no en `/`).
- **Funciona en celular** (Chrome Android y Safari iOS) y en computador, con pantalla táctil y con mouse. Muchas veces el jugador va a estar en la llamada desde el mismo celular.
  - Zonas táctiles grandes (≥ 44 px reales). `touch-action: manipulation` para evitar el zoom por doble toque. `overscroll-behavior: none` para que un deslizamiento no recargue la página.
  - Pedir **Wake Lock** (`navigator.wakeLock`) mientras haya una partida activa, para que la pantalla no se apague. Debe fallar en silencio si no está disponible.
  - Botón de pantalla completa.
  - Desbloquear el `AudioContext` con el primer toque.
- **Determinismo estricto.** Generar el manual y las reglas con la misma semilla debe dar exactamente lo mismo en cualquier navegador. Para eso:
  - Un PRNG propio, por ejemplo *sfc32* o *mulberry32* con hash *cyrb128* para semillas de texto. **Nunca `Math.random()`** en la generación de reglas.
  - Nada de `sort()` sin comparador explícito, ni `localeCompare`, ni iteración que dependa del orden de las claves de un objeto, ni aritmética de punto flotante en decisiones discretas (usa enteros).
- Rendimiento: 60 fps en un celular de gama media. Lienzo de baja resolución (sección 8.2), así que no debería haber problema.
- Sin dependencias en tiempo de ejecución, salvo que una sea pequeña, tenga licencia MIT y la copies dentro de `vendor/` con su licencia. Justifícalo en *Decisiones*.

---

## 4. DISEÑO DEL JUEGO

### 4.1 Flujo de pantallas

1. **Portada** (título, una frase seca, y el aviso *"Se juega en llamada. Uno desarma, el otro lee."*).
2. **Elegir rol:** `DESARMADOR` / `INDICADOR`. Dos opciones grandes, nada más.
3. **Elegir Expediente (1–9)** y **Nivel (1–5)**. Cada expediente se muestra como una carpeta con su número, su nombre y un detalle de escenario. Los niveles muestran su nombre y lo que implican (módulos, capas, tiempo, errores permitidos).
   - Opción avanzada, plegada: **"Edición personalizada"**. Un código de 4 a 6 caracteres que ambos escriben igual y que genera un manual distinto con las mismas reglas de diseño. Sirve para veteranos y le da escalabilidad infinita.
   - Opción plegada: **"Partida personalizada"**: número de módulos, tiempo y errores. El manual sigue siendo el del expediente.
4. **Verificación de sincronía.** Los dos ven un **Código de verificación** de 4 caracteres (por ejemplo `K7-RQ`) derivado de `(versión de reglas, expediente, nivel, edición)`. En el Desarmador aparece como una calcomanía en la bomba; en el Indicador, como un sello en la portada del manual. **Se lo dicen en voz alta. Si no coincide, eligieron distinto o uno tiene una versión vieja en caché.** El texto de la pantalla lo explica.
5. **Fase de lectura (2:00 por defecto; configurable por nivel en el JSON).** Los dos pulsan *"Empezar lectura"* a la vez, después de contar *"3, 2, 1"* en la llamada (la pantalla lo sugiere).
   - Desarmador: ve la bomba completa, puede girarla y mirar todas sus caras, **pero no puede interactuar** (las acciones están bloqueadas y se nota con un candado o una tapa de acrílico). Un letrero dice *"Describe la bomba a tu compañero"*.
   - Indicador: hojea el manual. Arriba hay una cuenta regresiva de 2:00 en el mismo estilo.
   - El Desarmador puede saltar la fase con *"Estamos listos"* (con confirmación).
6. **Desarme.** El reloj de la bomba corre **solo en la pantalla del Desarmador**.
   - Indicador: al terminar la lectura arranca un **"cronómetro de referencia"** en la esquina, marcado explícitamente como *aproximado (el reloj real lo tiene el desarmador)*. Se puede pausar, ajustar ±10 s y ocultar. No hay forma de sincronizarlo de verdad sin red, y eso se asume como parte del juego: el Desarmador debe ir cantando el tiempo y los errores.
7. **Fin.**
   - Explosión: fogonazo, el audio se corta en seco y queda un pitido agudo que se desvanece, y la pantalla queda en negro unos segundos. Después aparece el **"Informe del incidente"**: tiempo restante, módulos resueltos, errores, causa (tiempo o errores), semilla de la bomba (para reportar fallos) y botones *"Nueva bomba"* (mismo expediente y nivel) y *"Menú"*. **No existe "reintentar la misma bomba".**
   - Éxito: el ventilador se apaga, suena un relé, y aparece el informe con el tiempo restante y una calificación seca (por ejemplo *"Limpio"*, *"Con sudor"*, *"Por un pelo"*). Debe aparecer el récord local por expediente y nivel.

### 4.2 Sincronización sin red (el punto clave)

- **El manual depende solo de** `(VERSION_REGLAS, expediente, nivel, edición)`. A partir de eso se deriva `semillaReglas`, y de esa semilla salen **todas** las tablas, condiciones y variantes del manual.
- **La bomba se genera con una semilla aleatoria nueva cada vez** (`semillaBomba`), *usando las reglas de `semillaReglas`*. Así el Indicador **nunca necesita saber cuál bomba salió**, y cada partida es distinta aunque se repita el expediente.
- El **nivel** determina qué tipos de módulo pueden aparecer. El manual de ese nivel incluye **solo** las secciones de esos módulos (además de las generales), para no ahogar al Indicador en el nivel 1. Un mismo expediente debe mantener coherentes las reglas de un módulo entre niveles: el módulo de cables del Expediente 3 tiene las mismas reglas en el nivel 2 y en el nivel 5, salvo las *"fe de erratas"* propias de los niveles altos (4.9).
- **`VERSION_REGLAS`** es una constante. Si cambias una regla, súbela. Así el código de verificación cambia y nadie juega con versiones mezcladas.
- **Enlaces directos:** soporta parámetros en la URL, como `?rol=indicador&exp=4&niv=3&ed=XXXX`. En la pantalla de verificación, el Desarmador tiene un botón *"Copiar enlace para el indicador"*. Ese enlace abre directo el manual correcto y se puede mandar por WhatsApp.
- **Regla de equidad:** todo lo que el Indicador necesita está en el manual, y todo lo que el Desarmador necesita describir está visible en la bomba. Ninguna solución depende de información que solo exista en el código. Esto se verifica con tests (sección 12).

### 4.3 Temporizador, errores y anti-trampa

- El temporizador se basa en un **instante absoluto de fin** (`Date.now()`), no en restar en cada cuadro, para que no se desfase si el navegador pasa a segundo plano.
- **Persistencia anti-recarga:** la partida activa (semillas, estado de cada módulo, instante de fin y errores) se guarda en `localStorage` con cada acción. **Si el Desarmador recarga la página, vuelve a la misma bomba con el reloj que siguió corriendo.** Si al recargar el tiempo ya pasó, la bomba explotó. Recargar nunca sirve para escapar de la presión, pero un toque accidental tampoco destruye la partida.
- **Errores (strikes):** se ven como LEDs en la bomba. Según el nivel (en el JSON), cada error acelera el reloj (por ejemplo ×1,25) y el tic-tac suena más rápido. Al llegar al límite de errores, explota.
- En los últimos 30 s el tic se vuelve doble y la luz del escenario parpadea.

### 4.4 Capas

- La bomba es una caja con **2 o 3 capas** según el nivel:
  - **Capa 1 (carcasa):** módulos en la cara frontal y, en los niveles altos, también en la trasera. Para abrir la capa 2 hay que resolver todos los módulos de la capa 1 **y** quitar los tornillos de la tapa **en el orden que indica el manual** (el orden depende de las marcas de cada tornillo y de los bordes de la bomba). Un tornillo en mal orden es un error.
  - **Capa 2 (interior):** se ve con animación de tapa retirada, sonido de destornillador y luz más cálida. Tiene módulos nuevos.
  - **Capa 3 / Núcleo (niveles 3–5):** un módulo final que pide **recordar cosas de la partida** (4.6).
- Los módulos "necesitados" (4.5, tipo *needy*) pueden estar en cualquier capa y siguen activos hasta el final.

### 4.5 Bordes de la bomba (información para cruzar)

Cada bomba tiene datos en sus **caras laterales y trasera**, que el Desarmador debe girar para ver. Las reglas los usan todo el tiempo:
- **Número de serie** (6 caracteres alfanuméricos, en una placa remachada).
- **Baterías** (tipos AA y D, en portapilas visibles).
- **Puertos** (inventa 5 o 6 tipos con nombres propios y formas reconocibles).
- **Indicadores:** etiquetas de 3 letras **inventadas** (por ejemplo `TRN`, `GAS`, `PRC`, `VLT`...) con su LED encendido o apagado.
- **Calcomanía del fabricante** (con dibujo y color) y **fecha de fabricación**.
- La **calcomanía con el código de verificación** (4.1).

### 4.6 Memoria entre partes de la misma partida

- **Módulos de varias etapas** cuyas respuestas dependen de etapas anteriores (por ejemplo *Registro*, 5.1).
- **Núcleo / "Interrogatorio final":** pantalla con 2 a 4 preguntas sobre lo que pasó antes. Ejemplos: *"¿De qué color era el tercer cable que cortaste en el primer módulo de cableado?"*, *"¿Qué palabra mostró la pantalla de homófonos en la etapa 2?"*, *"¿Cuántos errores llevaban al abrir la capa 2?"*. Se responden con un teclado o con opciones. Cada módulo declara qué **recuerdos** registra (sección 11).
- El manual **avisa, en la página del núcleo, qué conviene anotar**. Esa página está hacia el final, así que el Indicador que no hojeó el manual en la fase de lectura se entera tarde. Esto premia la lectura previa, y es intencional.

### 4.7 Acertijos y dificultad para resolver

Haz que el género sea exigente de verdad, sin volverse injusto:
- **Referencias cruzadas:** las reglas dependen de los bordes (*"si la serie termina en un dígito impar y hay más de una batería D..."*).
- **Ambigüedad verbal deliberada:** símbolos inventados difíciles de describir y homófonos en español (5.1).
- **Acertijos dentro del manual:** algunos valores salen de una adivinanza corta o de un cálculo sencillo (*"use como clave el número de lados de la figura del sello de la portada multiplicado por las baterías"*). Son cálculos que se hacen de cabeza en pocos segundos, nunca de lápiz y papel largos.
- **Nivel 4–5:** páginas con **"fe de erratas"**, donde una regla de una página posterior anula otra anterior; párrafos **"tachados por censura"**, que se leen con un cifrado César cuyo desplazamiento sale de los bordes; e **"interferencia"** del escenario (4.8).
- Cada módulo debe poder resolverse en **20 a 60 s** con un buen equipo y en **60 a 150 s** con uno novato. Si un diseño tarda más que eso, simplifícalo.

### 4.8 Peligros del escenario (niveles 3+; se pueden apagar)

Cada expediente tiene un peligro propio, leve y que nunca bloquea del todo. Ejemplos: apagones de 2 a 3 s (el vagón de tren en un túnel), escarcha que tapa parte de un módulo y hay que frotar (la bodega frigorífica), vibración de la pantalla (la sala de máquinas), estática que ensucia la radio (la cabina del páramo). En el nivel 3 son ocasionales, y en el 5 frecuentes. Todo se controla en el JSON del escenario.

---

## 5. CATÁLOGO DE MÓDULOS

Todos son **originales** y **sus reglas se generan desde `semillaReglas`**: el mismo módulo tiene tablas distintas en cada expediente. Cada uno debe tener una luz de estado (apagada, roja de error, verde de resuelto) y sus propios sonidos.

### 5.1 Obligatorios (F1–F2)

| Id | Nombre | Peso | Nivel mín. | Idea |
|---|---|---|---|---|
| `cables` | **Cableado** | 1 | 1 | De 3 a 6 cables de colores, algunos con franja o marca. Hay que cortar uno; cuál depende de reglas condicionales en orden, que cruzan con la serie y las baterías. |
| `pulsador` | **Pulsador** | 1 | 1 | Un botón grande con color y una palabra. El manual dice si se presiona y suelta, o si se mantiene. Al mantenerlo se enciende una tira de luz cuyo color dice en qué dígito del reloj soltarlo. |
| `glifos` | **Teclado de glifos** | 2 | 1 | 4 teclas con **símbolos inventados**, dibujados con SVG o píxeles (diseña al menos 30, que no se parezcan a letras conocidas y sean difíciles de nombrar). El manual tiene columnas de glifos, y la que contiene los 4 da el orden. |
| `homofonos` | **Pantalla de homófonos** | 2 | 2 | 3 o 4 etapas. La pantalla muestra una palabra, y hay 6 botones con palabras. La gracia está en homófonos y palabras engañosas del español: *hay / ahí / ay*, *haya / halla / allá / aya*, *tuvo / tubo*, *vaca / baca*, *votar / botar*, *casa / caza*, *cierra / sierra*, *ves / vez*, *hola / ola*, *sí / si*, *té / te*, *aún / aun*, *hecho / echo*, *valla / vaya / baya*, *rallar / rayar*, *cocer / coser*, *hasta / asta*, *a ver / haber*, y además palabras de trampa como *NADA*, *VACÍO*, *ESPACIO*, *LETRA*, *AQUÍ*, *ESO*, *ESTO*, *PRESIONE*, y la pantalla en blanco. La palabra de la pantalla dice qué botón leer, y la palabra de ese botón dice cuál presionar según una lista del manual. |
| `registro_etapas` | **Registro de etapas** (memoria) | 2 | 2 | 5 etapas. Un número grande y 4 botones numerados. La respuesta de cada etapa depende de la posición o de la etiqueta presionada en etapas anteriores. Un error devuelve a la etapa 1. |
| `laberinto` | **Laberinto ciego** | 2 | 2 | Una rejilla de 6×6 con un punto, una meta y dos marcas que identifican cuál de los mapas del manual es. Las paredes no se ven. Chocar contra una pared es un error. |
| `resistencias` | **Banco de resistencias** | 2 | 3 | Guiño al dueño, que es de física. 3 resistencias con código de colores y un voltaje impreso en el módulo. El Indicador calcula valores o corrientes con la ley de Ohm, y una tabla dice qué terminal puentear según el rango. Las cuentas deben poder hacerse de cabeza (valores redondos). |
| `telegrafo` | **Telégrafo** | 2 | 3 | Una lámpara parpadea una palabra en Morse internacional (dominio público). El manual trae la tabla Morse y una lista de **palabras en español** con su frecuencia, y se sintoniza esa frecuencia con un dial. |
| `combinacion` | **Cerradura de rodillos** | 2 | 3 | 5 rodillos de letras. Hay que formar la única palabra posible de una lista del manual, y el Indicador debe ir descartando a partir de las letras que le dictan. |
| `valvula` | **Válvula** (needy) | 0 | 3 | Cada cierto tiempo pide una respuesta sí/no a una pregunta sobre la bomba. Si se ignora, error. |
| `condensador` | **Condensador** (needy) | 0 | 4 | Se carga solo, y hay que mantener presionada una palanca para descargarlo antes de que llegue al máximo. |
| `nucleo` | **Núcleo / Interrogatorio** | 0 | 3 | Sección 4.6. |
| `tornillos` | **Tapa con tornillos** | — | 2 | Mecánica de transición entre capas (4.4). |

### 5.2 Deseables (F6, si hay tiempo)

- `cifrado`: una palabra cifrada con un disco César y un desplazamiento que sale de los bordes.
- `osciloscopio`: una forma de onda (seno, cuadrada, triangular o diente de sierra) con una frecuencia relativa, que se cruza con una tabla.
- `secuencia_luces`: luces que destellan una secuencia, y la respuesta pasa por una tabla que cambia según los errores acumulados.
- Un **módulo firma por expediente**, ligado al escenario (sección 7).

---

## 6. DIFICULTAD Y BALANCE

**Principio exigido por el dueño:** cada nivel **reduce la proporción entre el tiempo disponible y la cantidad de cosas por resolver**. Mídelo con la *carga* = suma de los pesos de los módulos (las tapas y los needies suman aparte, como se indica abajo). Con eso, `tiempo = carga × s_nivel + extras`, y `s_nivel` debe ser **estrictamente decreciente**. Un test debe comprobarlo.

Todo vive en `data/dificultades.json`. Valores iniciales (calibrables):

| Nivel | Nombre | Módulos | Capas | Needies | s por unidad de carga | Errores permitidos | Aceleración por error | Lectura |
|---|---|---|---|---|---|---|---|---|
| 1 | Aprendiz | 3 | 1 | 0 | 75 s | 3 | no | 2:00 |
| 2 | Técnico | 5 | 2 | 0 | 55 s | 3 | no | 2:00 |
| 3 | Especialista | 7 + núcleo | 2 | 1 | 40 s | 2 | ×1,15 | 2:00 |
| 4 | Veterano | 9 + núcleo | 3 | 1–2 | 31 s | 2 | ×1,25 | 2:00 |
| 5 | Sin margen | 11 + núcleo | 3 | 2 | 24 s | 1 | ×1,25 | 2:00 |

- La tapa de tornillos suma 30 s por cada capa extra. El núcleo suma 45 s. Los needies no suman tiempo (son presión pura).
- Redondea el tiempo total a múltiplos de 15 s.
- Escribe `docs/BALANCE.md` con la tabla final, el razonamiento y cómo recalibrar después de jugar con amigos. Reconoce allí que **los valores reales solo se ajustan probándolos**.

---

## 7. EXPEDIENTES (9 escenarios)

Cada uno es un JSON en `data/expedientes/NN-nombre.json` con: nombre, frase de apertura, paleta (5 a 7 colores), dibujo del fondo (se dibuja en código), luz principal, ambiente sonoro, peligro (4.8), módulo firma (opcional) y estilo de su manual (ver 10.3). Propuesta (puedes ajustarla, pero que sean visualmente muy distintos):

1. **Baño de discoteca**: luz fluorescente verde que parpadea, bajo retumbando a través de la pared, azulejos sucios. Es el escenario más *Buckshot*.
2. **Bodega frigorífica**: luz azul fría, vaho, ventiladores. Peligro: escarcha.
3. **Vagón de tren nocturno**: traqueteo y luces que pasan por la ventana. Peligro: apagones en los túneles.
4. **Notaría**: escritorio de madera, sellos y papel carbón. El manual es un documento notarial con *artículos* y *parágrafos* que se remiten entre sí. Tiene humor burocrático seco.
5. **Laboratorio de física abandonado**: osciloscopio encendido y fuente de poder. Módulo firma: `resistencias` u `osciloscopio`.
6. **Cabina de radioaficionado en el páramo**: viento, estática y frío. Módulo firma: `telegrafo`. Peligro: estática.
7. **Sala de máquinas de un barco**: motor, vapor y luz roja de emergencia. Peligro: vibración.
8. **Bóveda de banco**: concreto y luz halógena. Módulo firma: `combinacion`.
9. **Observatorio**: oscuridad casi total y cúpula abierta. El laberinto se dibuja como una carta estelar.

Escalabilidad: **agregar un expediente = agregar un JSON**, más el dibujo del fondo si quieres uno propio. Documenta el paso a paso en `docs/AGREGAR_EXPEDIENTE.md`.

---

## 8. DIRECCIÓN DE ARTE

### 8.1 Referencias (descritas, no copiadas)
- **Buckshot Roulette:** cuarto oscuro con una sola luz cenital, suciedad industrial, *low-poly* de era PS1, colores cuantizados con tramado, ruido de VHS, acentos de color fuertes sobre negro, y un diseño de sonido en el que la muerte **corta el audio en seco**.
- **Inscryption:** objetos táctiles, artesanales e inquietantes, todo sobre una mesa.
- **El género de desactivar bombas:** caja con módulos encajados, cada uno con su LED, y un manual separado que parece un documento técnico real.

### 8.2 Cómo lograrlo en el navegador
- **La escena de la bomba se dibuja en un `<canvas>` de baja resolución interna** (por ejemplo 480×270, o 270×480 en vertical) y se escala con `image-rendering: pixelated`. Pixel art procedural, sin imágenes externas.
- **Paleta limitada por expediente** + **tramado ordenado (Bayer 4×4)** para las sombras y las degradaciones. Nada de degradados suaves.
- **Postproceso barato:** líneas de barrido, viñeta, grano animado, una aberración cromática leve y el parpadeo de la luz principal. Todo se puede apagar en *Ajustes* (para accesibilidad y celulares lentos).
- **Interacción tangible:** los cables se cortan con animación de alicate, los botones se hunden, los tornillos giran, la tapa se levanta, las luces de estado se reflejan en la carcasa, y la cámara tiembla un poco con los errores.
- Vista: la bomba sobre una mesa, iluminada desde arriba. Se gira con botones o deslizando (frontal, trasera, laterales y arriba). Al tocar un módulo se acerca (zoom) para operarlo.
- **Accesibilidad:** modo daltónico (los cables llevan además un patrón o letra), tamaño de texto del manual ajustable y opción de reducir los efectos.

### 8.3 Cosas que delatan "hecho con IA" y están PROHIBIDAS
Degradados morados o azules, glassmorphism, tarjetas redondeadas con sombra suave y blanca, emojis en la interfaz, íconos de "chispitas", tipografía Inter/Poppins/Roboto por defecto, botones en forma de píldora con brillo, la estructura de "landing page" con héroe centrado y tres tarjetas, frases de marketing ("¡Una experiencia inmersiva única!"), simetría perfecta en todo y textos de relleno. Si dudas, imita **un objeto físico** (un aparato, un papel, una carpeta), no una aplicación web.

### 8.4 Tipografías
Usa fuentes con licencia **SIL OFL**, instaladas con npm (`@fontsource/...`) y con sus `.woff2` **copiados a `assets/fonts/`** junto a su licencia (no las cargues de Google Fonts). Sugerencias: una monoespaciada pixelada para la bomba y la interfaz (tipo *VT323* o *Silkscreen*), una de máquina de escribir para el manual (tipo *Special Elite* o *Courier Prime*) y una condensada para los sellos. Si npm no tiene alguna, elige otra OFL y anótalo.

---

## 9. SONIDO (Web Audio sintetizado, sin archivos)

Escribe `src/audio/sintetizador.js` con funciones pequeñas y crea:
- **Tic-tac** del reloj: un clic corto con filtro pasa-altos. Se acelera con los errores y se vuelve doble en los últimos 30 s.
- **Corte de cable:** un ruido breve más un *clic* metálico.
- **Botón:** un clac al presionarlo y otro al soltarlo. **Tecla de glifo:** un clic de plástico.
- **Error:** un zumbador grave de onda cuadrada, con un temblor de cámara.
- **Módulo resuelto:** el clic de un relé más un "dín" corto y apagado.
- **Página del manual:** un barrido de ruido filtrado que suena a hoja que pasa, más un toque de papel. Suena en la pantalla del Indicador al cambiar de página.
- **Destornillador** (una ráfaga de clics), **tapa que se levanta** (un raspado), **zumbido del condensador**, **siseo de la válvula** y **pitidos Morse** (una onda seno).
- **Explosión:** un golpe de ruido con barrido pasa-bajos y una sub-frecuencia, **corte total del audio**, y luego un **pitido agudo** (seno de unos 4 kHz) que se desvanece en 3 s.
- **Desactivada:** el ventilador baja de revoluciones, un relé hace *chunk* y queda silencio.
- **Ambiente por expediente**, procedural y en volumen bajo: el bajo de la discoteca, el zumbido de la nevera, el traqueteo del tren, el viento, el motor...
- Controles de **volumen general, efectos y ambiente**, y silencio total. Se guardan en `localStorage`.

---

## 10. EL MANUAL DEL INDICADOR

### 10.1 Contenido
- Una portada con el número de expediente, el nivel, la edición, el **sello con el código de verificación**, la fecha y un aviso legal absurdo pero seco.
- **Índice con enlaces** y pestañas laterales por sección. En el celular, saltar entre módulos debe tomar un toque.
- Una sección general sobre cómo leer la bomba, los bordes, los errores y las capas.
- Una sección por módulo: una explicación breve, **tablas y diagramas generados desde `semillaReglas`** y uno o dos ejemplos.
- Las páginas de *fe de erratas*, censura y cifrado (niveles 4 y 5).
- La página del **núcleo** con *"Qué anotar"*.
- Un apéndice con el alfabeto Morse, los colores de las resistencias y la ley de Ohm, según los módulos del nivel.
- Un **bloc de notas** del Indicador, guardado en `localStorage` y con un botón para borrarlo.

### 10.2 Estilo
Papel fotocopiado: fondo crema con grano, bordes algo oscurecidos, un sello torcido de *CONFIDENCIAL*, la marca de una grapa, un aro de café ocasional (todo dibujado con CSS o SVG). Diagramas con trazo de "dibujado a mano" (jitter determinista desde la semilla). Texto de máquina de escribir. Debe leerse bien en un celular a pesar de la estética: **la legibilidad gana**.

### 10.3 Variación por expediente
La estructura es la misma, pero cambian el "membrete", el tono del texto y algunos ornamentos (la Notaría usa *Artículo 4°, parágrafo 2*; la cabina del páramo, una bitácora de radio; el barco, un manual de máquinas).

### 10.4 Impresión
Una hoja de estilos `@media print` para imprimir el manual completo de un expediente y nivel. Es un extra para jugar con el manual en papel.

---

## 11. ARQUITECTURA Y ESCALABILIDAD

### 11.1 Estructura de carpetas (orientativa)
```
index.html
.nojekyll
manifest.webmanifest           (F6, opcional)
src/
  main.js  config.js  version.js
  core/      rng.js semillas.js bomba.js generador.js temporizador.js errores.js persistencia.js verificacion.js
  modulos/   registro.js  cables/ pulsador/ glifos/ homofonos/ registro_etapas/ laberinto/ resistencias/ telegrafo/ combinacion/ valvula/ condensador/ nucleo/ tornillos/
             (cada uno: index.js = definición, reglas.js, manual.js, vista.js, tests en /tests)
  render/    lienzo.js paleta.js tramado.js postproceso.js escena.js camara.js entrada.js pixelfont.js
  manual/    manual.js paginas.js estilos-manual.css
  audio/     sintetizador.js sonidos.js ambientes.js
  ui/        portada.js rol.js seleccion.js verificacion.js lectura.js informe.js ajustes.js
  i18n/      es.json
data/        dificultades.json  expedientes/01-discoteca.json ... 09-observatorio.json
assets/fonts/ (+ licencias OFL)
tests/       *.test.js
docs/        DISENO.md BALANCE.md ARQUITECTURA.md AGREGAR_MODULO.md AGREGAR_EXPEDIENTE.md RUTA_LANZAMIENTO.md
README.md  GUIA_DE_USUARIO.md  STATUS.md  LEEME_MAÑANA.md  CHANGELOG.md  CREDITOS.md
```

### 11.2 Contrato de un módulo (todos lo cumplen)
```js
/** @type {DefinicionModulo} */
export default {
  id: 'cables', nombre: 'Cableado', peso: 1, nivelMinimo: 1, tipo: 'normal' | 'needy' | 'final',
  generarReglas(rng, ctxReglas)        // puro y determinista → datos del manual
  paginaManual(reglas, ctxManual)      // → nodo DOM o HTML de su sección
  generarInstancia(rng, reglas, bomba) // → estado inicial
  dibujar(estado, pintor, t)           // pinta en el lienzo de baja resolución
  zonas(estado)                        // zonas táctiles: [{id, x, y, w, h}]
  accion(estado, idZona, evento, bomba)// → { estado, resultado: 'nada'|'ok'|'error'|'resuelto', sonido? }
  solucionar(estado, reglas, bomba)    // solo para tests: secuencia de acciones correcta
  recuerdos(estado)                    // hechos para el núcleo: [{clave, pregunta, respuesta, opciones?}]
}
```
- Un **registro central** (`modulos/registro.js`). **Agregar un módulo = crear su carpeta y registrarlo en una línea.** Documéntalo en `docs/AGREGAR_MODULO.md` con un módulo de ejemplo mínimo.
- El **generador** elige los módulos según el nivel y la capa, calcula la carga y el tiempo con `dificultades.json` y reparte los módulos en caras y capas.
- Estado de partida serializable (JSON) para la persistencia y para depurar.
- **i18n:** ninguna cadena visible escrita directamente en el código de la interfaz.

### 11.3 Pensando en un lanzamiento futuro
`docs/RUTA_LANZAMIENTO.md`: qué faltaría para publicarlo en itch.io (un zip del sitio), para empaquetarlo como aplicación de escritorio (Tauri o Electron) o móvil (PWA o Capacitor), cómo agregar un modo en línea opcional con servidor en el futuro (sin romper el modo sin red), y un listado de los puntos de extensión (módulos, expedientes, idiomas, modos). Recomienda revisar la licencia y la marca antes de lanzar.

---

## 12. CALIDAD Y PRUEBAS

Con `node --test` (sin frameworks pesados; si necesitas un DOM, `jsdom` como dependencia de desarrollo):
1. **Determinismo:** el mismo `(versión, exp, nivel, edición)` → el mismo código de verificación y el mismo HTML del manual (compara un hash). Ejecútalo dos veces en el mismo proceso y además contra una instantánea guardada en `tests/instantaneas/`.
2. **Equidad y solubilidad:** para cada módulo y cada expediente, genera **≥ 2.000 bombas** y verifica que `solucionar()` resuelve usando **solo** los datos visibles más las reglas, y que la solución es **única** cuando el diseño así lo dice.
3. **Las reglas no se contradicen:** ninguna combinación de bordes deja un módulo sin respuesta válida.
4. **Balance:** `s_nivel` es estrictamente decreciente, y la carga por nivel queda dentro de los rangos de la tabla.
5. **Persistencia:** serializar y luego deserializar en medio de una partida deja el mismo estado. Recargar después del fin da explosión.
6. **Recuerdos:** cada pregunta del núcleo tiene respuesta y es consistente con lo que ocurrió.
7. **Smoke test de navegador:** intenta instalar Playwright con Chromium. **Si la red del entorno no lo permite, no pierdas tiempo**: anótalo en *Problemas conocidos* y usa `jsdom` para cargar `index.html` y recorrer el flujo de las pantallas.
8. Antes de cerrar cada fase: revisa en el código que no se llame a `Math.random()` dentro de `generarReglas` (agrega un test que lo detecte con `grep`).

---

## 13. DOCUMENTACIÓN PARA HUMANOS

### 13.1 `README.md` (lo que verá cualquiera en GitHub)
- Título y una línea. **Enlace para jugar arriba de todo: https://keriveram.github.io/corte-limpio/**
- Cómo se juega en 5 líneas, y por qué no necesita servidor (manual por semilla + bomba aleatoria + código de verificación).
- Capturas: si puedes generarlas con Playwright, guárdalas en `docs/img/`; si no, omítelas.
- Estructura del proyecto, cómo correr las pruebas, cómo agregar un módulo o un expediente (con enlaces a `docs/`), la hoja de ruta, los créditos, y "Todos los derechos reservados — © Orizo" (el dueño decide la licencia después; las fuentes conservan su licencia OFL).

### 13.2 `GUIA_DE_USUARIO.md` (para jugadores, en español claro)
Qué se necesita (dos dispositivos y una llamada), los pasos de una partida, qué hace cada rol, la verificación, la fase de lectura, los errores, las capas, el núcleo, consejos de comunicación (cómo describir glifos, deletrear con un alfabeto de palabras, cantar el tiempo), los niveles explicados, los ajustes y preguntas frecuentes (*"recargué y la bomba siguió"*, *"no coincide el código"*, *"no suena nada en iPhone"* → tocar la pantalla o quitar el modo silencio). También dentro del juego, como botón *"Cómo jugar"* en la portada.

### 13.3 `docs/DISENO.md`
El documento de diseño: los pilares (presión, comunicación, memoria, estética tangible), las decisiones importantes y lo que se descartó.

### 13.4 `LEEME_MAÑANA.md` (para el dueño, lo primero que lee)
1. **El enlace para jugar** y si ya lo verificaste.
2. Qué quedó hecho y qué no, por fases, con honestidad. Si algo no funciona o no se probó, dilo.
3. Cómo hacer la **primera partida de prueba** (expediente 1, nivel 1), en 6 pasos.
4. Las 5 decisiones de diseño más importantes que tomaste solo, para que el dueño las revise.
5. Lo que recomiendas ajustar después de jugar (balance y tiempos).

---

## 14. FASES (ORDEN ESTRICTO)

Cada fase termina con: tests verdes → commit + push → `STATUS.md` actualizado.

- **F0 — Esqueleto (≈15 min):** la estructura de carpetas, `index.html` con la portada y la elección de rol funcionando, `.nojekyll`, `README.md` mínimo con el enlace, `STATUS.md`, `package.json` de desarrollo y el primer test. **Push inmediato** para que el sitio quede publicado desde el principio.
- **F1 — Partida mínima jugable:** el PRNG y las semillas, la selección de expediente y nivel, la verificación, la fase de lectura, el temporizador absoluto, los errores, la explosión y el éxito, la persistencia anti-recarga, la vista de la bomba (todavía sencilla, pero ya en el lienzo pixelado), los bordes, **los módulos `cables`, `pulsador` y `glifos`** con sus páginas de manual, el manual navegable en el celular y los sonidos básicos (tic, corte, error, explosión, hoja). Con las pruebas 1 a 5. **Al terminar F1 el juego ya debe poder jugarse de verdad en el nivel 1.**
- **F2 — Profundidad:** `homofonos`, `registro_etapas` y `laberinto`, las capas con `tornillos`, `valvula`, el núcleo con los recuerdos y los niveles 1 a 3 completos.
- **F3 — Resto del catálogo obligatorio y niveles 4–5:** `resistencias`, `telegrafo`, `combinacion`, `condensador`, la fe de erratas, la censura y cifrado, la aceleración por errores y `dificultades.json` final + `BALANCE.md`.
- **F4 — Los 9 expedientes:** las paletas, los fondos, los ambientes, los peligros, los membretes del manual y los módulos firma que ya existan.
- **F5 — Pulido de arte y sonido:** el postproceso, las animaciones tangibles, todos los sonidos de la sección 9, los ajustes, la accesibilidad, el cronómetro de referencia del Indicador, el bloc de notas, *"Copiar enlace para el indicador"*, Wake Lock y pantalla completa. Revisa la lista de la sección 8.3 punto por punto.
- **F6 — Documentación y extras:** README completo, GUIA, `docs/` y `CREDITOS.md`. Si sobra tiempo: módulos deseables (5.2), impresión del manual, PWA sin conexión (con caché versionada por `VERSION_REGLAS`, para no servir versiones viejas) y récords locales.
- **F7 — QA final:** corre todas las pruebas. Juega tú mismo los flujos con el smoke test o, como mínimo, revisa cada pantalla en jsdom. Revisa la legibilidad en 360 px de ancho. Corrige lo que encuentres. Escribe `LEEME_MAÑANA.md` y deja `STATUS.md` en *"Terminado"*.

---

## 15. DEFINICIÓN DE TERMINADO

- [ ] El enlace https://keriveram.github.io/corte-limpio/ abre la portada (si GitHub Pages no está activado, dilo en `LEEME_MAÑANA.md`: lo activa el dueño en *Settings → Pages*).
- [ ] Una partida completa en el nivel 1 y otra en el nivel 3 se pueden jugar de principio a fin en un celular.
- [ ] El código de verificación coincide en dos navegadores distintos para la misma selección.
- [ ] Recargar en medio de una partida no la reinicia ni detiene el reloj.
- [ ] Los 9 expedientes y los 5 niveles existen, y `s_nivel` es decreciente.
- [ ] Hay al menos 10 módulos de la tabla 5.1 más el núcleo, y todos pasan las pruebas de equidad.
- [ ] Todos los sonidos de la sección 9 existen y se pueden silenciar.
- [ ] README, GUIA_DE_USUARIO, `docs/` y LEEME_MAÑANA están escritos.
- [ ] No hay recursos con derechos de terceros ni nombres comerciales de otros juegos dentro del juego.

## 16. NO HACER

- No pedir confirmación ni dejar la sesión esperando una respuesta.
- No usar un backend, ni servicios externos, ni CDN, ni analíticas, ni rastreadores.
- No usar `Math.random()` en las reglas. No ordenar sin comparador.
- No copiar reglas, textos ni símbolos de otros juegos.
- No pasar más de 20 minutos peleando con una herramienta que no se instala: busca otra ruta y anótalo.
- No reescribir lo que ya funciona sin una razón anotada en *Decisiones*.
