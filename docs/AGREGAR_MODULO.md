# Cómo agregar un módulo

1. **Cree la carpeta** `src/modulos/<id>/` con, por costumbre, cuatro archivos:
   - `reglas.js`: `generarReglas(rng)` y las funciones que deciden la respuesta correcta.
   - `manual.js`: `paginaManual(reglas, ctx)` (y `apendice` si hace falta una tabla de referencia).
   - `vista.js`: `dibujar(estado, p, t, ctxJ)` en coordenadas 128×128 y `zonas(estado)`.
   - `index.js`: junta todo y exporta el objeto del contrato (ver `ARQUITECTURA.md`).
2. **Reglas solo con el `rng` recibido.** Nada de azar del navegador, y todo `sort()` con comparador
   (`porNumero`, `porTexto` de `src/core/rng.js`). Las condiciones sobre los bordes salen de
   `condicionAleatoria(rng)` y se evalúan con `evaluar(cond, bordes)`; su texto, con `textoCondicion(cond)`.
3. **Equidad.** `visible(estado)` debe devolver solo lo que el Desarmador ve. `solucionar(visible, reglas,
   bordes)` debe resolver el módulo con eso. Si la solución debe ser única, rechace en `generarInstancia`
   las instancias ambiguas (vea `combinacion` o `glifos`).
4. **Textos** en `src/i18n/es.json`: el nombre en `modulos.<nombre>`, el nombre corto en `modulosCorto`,
   y una sección propia con los textos del manual. Si el módulo registra recuerdos, agregue la pregunta
   en `recuerdos.pregunta` y qué anotar en `recuerdos.anotar`, y el código en `CLAVES` del núcleo.
5. **Registro:** una línea de importación y una entrada en `MODULOS` de `src/modulos/registro.js`.
6. **Censura (opcional):** envuelva con `ctx.filtro` los párrafos condicionales de su página para que
   puedan salir cifrados en niveles 4–5.
7. **Fe de erratas (opcional):** implemente `fesDeErratas(reglas, rng)` que devuelva `{reglas, nota}`,
   con la nota como clave de texto en `erratas.<id>`.
8. **Pruebas:** `CL_ACTUALIZAR_INSTANTANEAS=1 npm test`. La prueba de equidad incluye el módulo nuevo
   automáticamente. Suba `VERSION_REGLAS` en `src/version.js`: el manual cambió.
9. **Balance:** dele un `peso` (1 corto, 2 normal, 3 largo) y revise con
   `node tests/ayudas/medir-balance.mjs` que la carga de cada nivel siga en su rango.
