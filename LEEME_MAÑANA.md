# Léame mañana

## 1. El enlace para jugar

**https://keriveram.github.io/corte-limpio/**

- La API de GitHub dice que el repositorio **tiene GitHub Pages activado** (`has_pages: true`, rama `main`).
- **No pude abrir el enlace desde la sesión de trabajo**: la red de esa sesión no deja entrar a `github.io`.
  Todo se probó en un servidor local con el mismo código. Abra el enlace en su celular; si ve un 404,
  revise *Settings → Pages* y deje "Deploy from a branch", rama `main`, carpeta `/ (root)`. Puede tardar
  un par de minutos después de cada push.

## 2. Qué quedó hecho y qué no

| Fase | Estado |
|---|---|
| F0 Esqueleto | Hecho. |
| F1 Partida mínima | Hecho: semillas, verificación, lectura, reloj absoluto, errores, explosión y éxito, persistencia, lienzo pixelado, bordes, Cableado, Pulsador, Glifos, manual, sonidos. |
| F2 Profundidad | Hecho: Homófonos, Registro de etapas, Laberinto, capas con Tornillos, Válvula, Núcleo con recuerdos. |
| F3 Catálogo y niveles 4–5 | Hecho: Resistencias, Telégrafo, Rodillos, Condensador, fe de erratas, censura con César, aceleración por errores, balance y `docs/BALANCE.md`. |
| F4 Expedientes | Hecho: paletas, fondos, ambientes, peligros, membretes, ornamentos del manual y módulos firma de los 9. |
| F5 Arte y sonido | Hecho: postproceso, alicate, tapa que sube, reflejos, sonidos de la sección 9, ajustes, accesibilidad. |
| F6 Documentación | Hecho: README, guía, `docs/`, créditos, cambios. Extra: modo sin conexión. |
| F7 QA | Hecho: 38 pruebas con `npm test` y prueba de humo en Chromium (`npm run smoke`) que juega los niveles 1, 3 y 5 tocando el lienzo. |

**Con honestidad, lo que no está probado o no está:**

- **No se probó en un celular real ni entre dos dispositivos de verdad.** Se probó en Chromium con
  pantalla de 360 px y con toques simulados. Falta probar en iPhone (Safari) y en Android.
- **El sonido no lo escuchó nadie.** El código suena sin errores, pero los volúmenes y timbres se
  ajustaron a ojo. Revise que el ambiente no tape los efectos.
- **Rendimiento en celulares viejos:** el postproceso y la estática del páramo dibujan mucho por
  cuadro. Si va lento, apague *Efectos visuales* en Ajustes.
- **Módulos deseables (cifrado, osciloscopio, secuencia de luces):** no se hicieron.
- **PWA:** funciona sin conexión, pero no tiene íconos para "instalar como app".
- Los tiempos (`data/dificultades.json`) son una primera estimación: solo se ajustan jugando.

## 3. La primera partida de prueba (expediente 1, nivel 1)

1. Llame a alguien y que los dos abran el enlace. Toquen **Empezar**.
2. Usted elige **Desarmador**; la otra persona, **Indicador**.
3. Los dos eligen **Expediente 01 (Baño de discoteca)** y **Nivel 1**, y tocan *Continuar*.
4. Díganse el **código de verificación** en voz alta. Si coincide, *Coincide: seguir*.
5. Cuenten «3, 2, 1» y toquen **Empezar lectura**. Describa la bomba girándola (lados, atrás, arriba)
   mientras la otra persona hojea el manual. Cuando estén listos, *Estamos listos* (dos toques).
6. Toque un módulo para ampliarlo, descríbalo y haga lo que le digan. Cante el tiempo. Al final verá el
   informe; *Nueva bomba* da otra del mismo expediente y nivel.

## 4. Cinco decisiones que tomé solo (para que las revise)

1. **La clave del César sale del propio manual, no de la bomba.** El manual no conoce la bomba concreta,
   así que la clave es "lados de la figura del fabricante X + posición del puerto Y en la galería". Es
   determinista y se descifra en la lectura. La alternativa (una clave por bomba) obligaba a imprimir el
   párrafo cifrado con todas las claves posibles.
2. **Notaría y Bóveda recibieron peligros nuevos** ("papeleo": hojas que caen sobre la bomba y se quitan
   con un toque; "alarma": baliza roja que tiñe los colores), porque la propuesta original no les daba uno.
3. **Las reglas de un módulo no dependen del nivel** (la semilla de reglas no incluye el nivel); el nivel
   solo agrega fe de erratas y censura. Así lo aprendido en un nivel sirve en el siguiente.
4. **El banco de resistencias siempre deja un 15 % de margen** respecto de los límites de la tabla, para
   que baste una estimación mental, y los cuatro bornes salen con la misma frecuencia.
5. **Los needies no se repiten** en una misma bomba (nivel 5 = una válvula y un condensador), y el
   condensador empieza a cargarse 20 s después de arrancar el reloj.

(Más decisiones en `STATUS.md` y en `docs/DISENO.md`.)

## 5. Qué ajustar después de jugar

- **Tiempos:** si siempre sobra más del 40 % del reloj en un nivel, baje su `segPorCarga` un 10 %; si
  casi nunca terminan, súbalo un 10 % (ver `docs/BALANCE.md`).
- **Pesos de módulos:** si un módulo se siente mucho más largo que otros de su peso (sospechosos: la
  Cerradura de rodillos y el Laberinto), súbale el peso a 3.
- **Needies:** si la válvula o el condensador hacen imposible el nivel 5, alargue sus tiempos
  (`ACTIVA_MS` de la válvula, `SUBIDA_MS` del condensador).
- **Peligros:** si molestan más de la cuenta, baje la `frecuencia` en el JSON de cada expediente.
- Cualquier cambio de **reglas** (no de tiempos) obliga a subir `VERSION_REGLAS` en `src/version.js`.
