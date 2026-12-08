# Cómo agregar un expediente

1. **Copie** `data/expedientes/01-discoteca.json` a `data/expedientes/NN-nombre.json` y edite:
   - `numero`, `nombre`, `apertura` (la frase seca de la carpeta) y `detalle` (el escenario en una línea).
   - `paleta`: los colores del entorno (`fondo`, `mesa`, `mesaClara`, `mesaOscura`, `metal`, `metalClaro`,
     `metalOscuro`, `luz`, `acento`). Los colores con nombre de las reglas (rojo, azul…) no se tocan.
   - `luz`: `tipo` (`oscura` oscurece el pozo de luz), `color` y `parpadeo` (0 a 3).
   - `ambiente`: uno de `discoteca`, `nevera`, `tren`, `notaria`, `laboratorio`, `viento`, `motor`,
     `boveda`, `observatorio` (o uno nuevo en `src/audio/ambientes.js`).
   - `peligro`: `tipo` (`apagon`, `tunel`, `escarcha`, `papeleo`, `interferencia`, `estatica`,
     `vibracion`, `alarma`, `oscuridad` o `ninguno`), `nombre` y `frecuencia` (`[n2, n3, n4, n5]`,
     de 0 a 3, por nivel desde el 2).
   - `moduloFirma`: el `id` de un módulo que debe aparecer siempre desde su nivel mínimo, o `null`.
   - `manual`: `membrete`, `tono` (`seco`, `tecnico`, `notarial`, `bitacora`, `maquinas`, `academico`,
     `astronomico`; cambia cómo se rotulan las secciones) y `ornamento` (`cinta`, `etiqueta`, `tiquete`,
     `sello`, `cuadricula`, `bitacora`, `remaches`, `perforado`, `estrellas`).
   - `fondo`: el nombre del dibujo del fondo.
2. **Agregue el número** a `data/expedientes/indice.json`.
3. **Fondo (opcional):** en `src/render/fondos.js`, agregue funciones con el nombre de su `fondo` en
   `PAREDES`, `MESAS` y `OBJETOS` (capa fija) y, si quiere algo animado, un `case` en `animado()`.
   Sin eso se usa la mesa de tablones.
4. **Pruebe:** `npm test` y juegue una partida. Como la semilla incluye el número de expediente, el
   manual nuevo sale distinto de los demás sin tocar ninguna regla.
