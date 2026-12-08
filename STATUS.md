# STATUS
Última actualización: 2026-12-08 04:49 UTC
Fase actual: Terminado
## Hecho
- F0: estructura de carpetas, index.html con portada y elección de rol, .nojekyll, package.json de desarrollo, fuentes OFL (VT323, Courier Prime, Oswald) en assets/fonts con su licencia, primera prueba (node --test).
- F1: PRNG (cyrb128+sfc32, solo enteros), semillas, código de verificación y sus pruebas.
- F1: bordes, condiciones, módulos cables/pulsador/glifos (reglas, manual, vista), generador de bombas, motor de partida (reloj absoluto, errores, capas), persistencia y prueba de equidad.
- F1: interfaz completa (selección, verificación, lectura, desarmador con lienzo pixelado y zoom, indicador con manual navegable, informe, ajustes, cómo jugar), sonidos básicos y ambientes, pruebas de determinismo/persistencia/balance.
- F2: módulos homofonos, registro_etapas, laberinto, tornillos (tapa entre capas), valvula (needy), núcleo con recuerdos; simulación de partidas completas por nivel.
- F2 terminada: niveles 1 a 3 completos y jugables (capas, tapa, válvula, núcleo), revisados en navegador.
- F3: módulo Banco de resistencias (código de colores, serie, ley de Ohm, borne por rango; apéndice con tabla de colores; recuerdo de voltaje; bornes equilibrados).
- F3: módulo Telégrafo (lámpara Morse con pitido al ampliar, 16 palabras en español → frecuencia, dial y TX; apéndice Morse; corrimiento de fila según bordes).
- F3: módulo Cerradura de rodillos (5 rodillos × 6 letras, 30 palabras por expediente con solución única garantizada; variante al revés según bordes).
- F3: módulo Condensador (needy, nivel 4+: se carga en ~55 s, la palanca correcta lo vacía en ~6 s, la equivocada lo carga ×3); los needies ya no se repiten en una bomba mientras haya tipos distintos.
- F3: fe de erratas (niveles 4–5: 1 o 2 correcciones en una página posterior que cambian la regla vigente de resistencias, telégrafo, condensador, válvula o pulsador) y censura con cifrado César (1 o 2 módulos, máx. 2 párrafos cada uno; página con la clave y tira del alfabeto).
- F3: dificultades.json confirmado con la tabla de la sección 6 (carga dentro de rango en los 5 niveles, s_nivel decreciente, aceleración ×1,15/×1,25) y docs/BALANCE.md con tabla, mediciones de 600 bombas por nivel y guía de recalibración; script tests/ayudas/medir-balance.mjs.
- F4: peligros del escenario en src/render/peligros.js (apagón, escarcha que se frota, túnel, papeleo que se quita con un toque, interferencia, estática, vibración, alarma, oscuridad con linterna en el último toque); deterministas por (bomba, ventana de 20 s), nunca en los primeros 20 s, frecuencia por nivel desde el JSON; sonido propio; desactivables en Ajustes.
- F4: fondos propios por expediente (pared, superficie y objeto del lugar en capa fija cacheada + detalles animados: luces del tren, vaho, osciloscopio, baliza, estrellas); módulo firma garantizado (exp. 5 resistencias, 6 telégrafo, 8 rodillos) desde su nivel mínimo; ornamentos del manual por expediente (cinta, etiqueta de frío, tiquete, sello notarial, cuadrícula, bitácora, remaches, perforado, estrellas) y parágrafos notariales con remisiones.
- F5: postproceso desactivable (barrido, viñeta tramada, grano, aberración leve, bajón de luz); animaciones: alicate al cortar, tapa que sube al abrir capa, reflejo del LED en la carcasa; zumbido continuo del condensador; efectos apagados por defecto si el sistema pide menos movimiento.
- F5: revisión de la lista 8.3 en todas las pantallas (sin degradados morados, sin vidrio, sin emojis: se quitó un símbolo de copo de nieve del adorno del manual; todo imita papel, placas y carpetas); sonidos de la sección 9 completos (tic doble en los últimos 30 s y acelerado por errores, corte, botón, tecla, error, resuelto, hoja, destornillador, tapa, condensador, válvula, Morse, explosión con corte y pitido, desactivada, ambientes).
- F6: README completo con capturas (docs/img), GUIA_DE_USUARIO.md, docs/DISENO.md, docs/ARQUITECTURA.md, docs/AGREGAR_MODULO.md, docs/AGREGAR_EXPEDIENTE.md, docs/RUTA_LANZAMIENTO.md, CREDITOS.md y CHANGELOG.md.
- F6: modo sin conexión (sw.js de red primero con caché nombrada por versión de reglas y de app; borra cachés viejas; manifest.webmanifest). Impresión del manual y récords locales ya existían.
- F7: tests/smoke/smoke.mjs (npm run smoke): servidor propio + Chromium; juega niveles 1, 3 y 5 completos tocando el lienzo, recarga a mitad de partida (misma bomba, reloj siguió), comprueba el código de verificación entre Desarmador e Indicador y que el manual no se desborde en 360 px. Todo pasa.
- F7: informe legible a 360 px (datos apilados en pantallas angostas); revisadas portada, rol, selección, verificación, cómo jugar, ajustes, manual e informe a 360 px; LEEME_MAÑANA.md escrito. 38 pruebas (npm test) y prueba de humo (npm run smoke) en verde.
## SIGUIENTE PASO EXACTO
Terminado. Si una sesión reanuda: jugar con personas reales y recalibrar data/dificultades.json según docs/BALANCE.md; luego los opcionales de abajo.
## Pendiente (en orden)
- Probar en celulares reales (iPhone/Safari y Android) y entre dos dispositivos en llamada.
- Recalibrar tiempos y pesos con partidas reales (docs/BALANCE.md).
- Opcional: módulos deseables 5.2 (cifrado, osciloscopio, secuencia de luces).
- Opcional: íconos para instalar como app (el modo sin conexión ya funciona).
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
- Núcleo: muestra un código (R-xx) y opciones; la pregunta está en el manual. Así el Indicador participa y la lectura previa (página 'Qué anotar') importa.
- Núcleo: no pregunta por un tipo de módulo que aparezca dos veces en la bomba (evita ambigüedad).
- Válvula: primera activación a los 50 s del desarme, 35 s para responder, descansos de 40 a 70 s; tiempos en reloj real (no se aceleran con errores).
- Tornillos: orden por tipo de cabeza (prioridad del manual) y desempate en sentido horario desde una esquina, antihorario si se cumple una condición de bordes. Se ven arriba, con la calcomanía de verificación.
- Registro de etapas: un error reinicia en la etapa 1 con números nuevos (derivados de la semilla de la instancia y el número de intento).
- Resistencias: la instancia se genera con al menos 15 % de margen respecto a cualquier límite de la tabla, para que una estimación mental baste; el rango objetivo se sortea primero para que los 4 bornes salgan con igual frecuencia.
- Telégrafo: peso 2 y nivel mínimo 3 según la tabla 5.1; el pitido Morse solo suena con el módulo ampliado, para no ensuciar el audio.
- Rodillos: los distractores de cada rodillo salen de letras de otras palabras de la lista en esa posición, para obligar a descartar con varios rodillos; se rechaza toda instancia con más de una palabra formable.
- Condensador: empieza a cargarse 20 s después de arrancar el reloj, para que el equipo se organice; al llenarse cuenta un error y vuelve a cero.
- Needies: se eligen sin repetir tipo (bolsa barajada) mientras haya tipos disponibles.
- Censura: el manual no conoce la bomba concreta, así que la clave del César sale de los datos de bordes del propio manual (lados de la figura de un fabricante + posición de un puerto en la galería). Así es determinista y el Indicador puede descifrar durante la lectura.
- Erratas: la página del módulo muestra la regla original y cada página de módulo recuerda revisar la Fe de erratas (en todas, para no delatar cuáles cambian).
- Nivel 4: la carga siempre da 16 porque sus 9 módulos agotan el catálogo de 9 tipos normales antes de repetir; se deja así (cambia solo al sumar módulos).
- Notaría y bóveda no tenían peligro: se les dio 'papeleo' (hojas que caen sobre la bomba) y 'alarma' (baliza roja que tiñe los colores), para cumplir 'cada expediente tiene un peligro propio'.
- El módulo firma se pasa al generador como opción (firma) desde el JSON del expediente; el generador sigue siendo puro.
- El service worker solo se registra en https (GitHub Pages) y usa red primero: con red siempre se sirve lo último publicado; sin red, lo último guardado. Así no se mezclan versiones del manual.
## Problemas conocidos
- No se pudo abrir https://keriveram.github.io/corte-limpio/ desde la sesión (la red de la sesión bloquea github.io). La API dice que Pages está activado (has_pages: true). Verificarlo a mano.
- No se probó en dispositivos reales ni se escuchó el audio; solo Chromium sin cabeza con toques simulados.
- En celulares lentos, el postproceso y la estática del páramo pueden costar cuadros por segundo: se apagan en Ajustes.
