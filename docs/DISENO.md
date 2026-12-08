# Documento de diseño — Corte Limpio

## La idea en una frase

Dos personas en una llamada: una tiene la bomba y no tiene el manual; la otra tiene el manual y no ve
la bomba. Lo único que las une es la voz.

## Pilares

1. **Presión.** Un reloj que solo ve uno de los dos, errores que lo aceleran, needies que interrumpen
   y peligros del escenario que estorban justo en mal momento. Cada nivel da menos segundos por cada
   cosa que hay que resolver (ver `BALANCE.md`).
2. **Comunicación.** Todo está diseñado para que describir cueste: glifos inventados sin nombre,
   homófonos del español (*tubo / tuvo*, *haya / halla / allá*), bandas de colores, Morse, letras
   en rodillos. La regla de equidad es estricta: lo que el Indicador necesita está en el manual y lo
   que el Desarmador necesita describir está a la vista. Las pruebas lo comprueban con miles de bombas.
3. **Memoria.** El registro de etapas depende de lo que se presionó antes; el núcleo pregunta al final
   por cosas de la misma partida. El manual avisa qué anotar, pero en la página del núcleo, al final:
   premia al equipo que usa bien la fase de lectura.
4. **Estética tangible.** La bomba es un aparato sobre una mesa bajo una sola luz; el manual es una
   fotocopia grapada con aros de café. Píxeles grandes, paleta corta, tramado en vez de degradados,
   sonidos sintetizados secos. Si algo parece una página web, está mal.

## Decisiones importantes

- **Sin red, por semilla.** El manual depende solo de `(VERSION_REGLAS, expediente, nivel, edición)`.
  La bomba usa una semilla aleatoria pero obedece las reglas de ese manual. Un código de verificación
  de 4 caracteres confirma en voz alta que los dos están en lo mismo. Esto elimina el servidor, las
  cuentas y la latencia, a cambio de que el reloj no se pueda sincronizar (se asume: el Desarmador lo canta).
- **Las reglas de un módulo no cambian entre niveles** dentro de un expediente. El nivel solo decide qué
  módulos aparecen y agrega fe de erratas y censura en 4–5. Así un equipo que aprendió el expediente 3
  en nivel 2 no tiene que reaprenderlo en nivel 4.
- **Generador propio (cyrb128 + sfc32) y solo enteros.** Nada de azar del navegador en las reglas, nada
  de ordenar sin comparador: el mismo manual sale idéntico en cualquier navegador.
- **Reloj absoluto y partida guardada con cada acción.** Recargar no salva a nadie de la presión, pero
  un toque accidental tampoco arruina una partida.
- **No existe "reintentar la misma bomba".** La explosión cierra la partida; el informe solo ofrece una
  bomba nueva. Es lo que hace que cada error pese.
- **Censura con clave sacada del propio manual.** El manual no conoce la bomba concreta, así que la clave
  del cifrado César sale de datos de bordes que el manual sí trae (lados de la figura de un fabricante
  más la posición de un puerto en la galería). Es determinista y se puede descifrar durante la lectura.
- **Fe de erratas visible.** Todas las páginas de módulos recuerdan revisar la fe de erratas, no solo las
  afectadas, para no delatar cuáles cambiaron.
- **Peligros visuales y deterministas.** Salen de un hash de (bomba, ventana de 20 s): nunca tocan las
  reglas, nunca ocurren en los primeros 20 s, duran segundos y se pueden apagar.
- **Banco de resistencias con margen.** La corriente siempre queda al menos un 15 % lejos de los límites
  de la tabla: se puede estimar de cabeza sin calculadora.

## Lo que se descartó

- **Sincronizar el reloj por red** (WebRTC, servidor): rompe el "abre el enlace y ya" y agrega fallos.
- **Reintentar la misma bomba**: quita el peso a los errores.
- **Censura cuya clave dependa de la bomba concreta**: exigiría imprimir el párrafo cifrado con todas las
  claves posibles y llenaría el manual de ruido.
- **Degradados suaves, vidrio esmerilado, tarjetas redondeadas**: la estética debe parecer un objeto, no
  una aplicación.
- **Imágenes o audio en archivos**: todo se dibuja y se sintetiza en código, sin derechos de terceros.
- **Dos needies del mismo tipo a la vez**: solo confundía (se eligen sin repetir).

## Variación por expediente

Cada expediente cambia la paleta, el fondo, la luz, el ambiente sonoro, el peligro, el membrete y el
tono del manual (secciones, artículos notariales con parágrafos, entradas de bitácora, averías, prácticas,
cartas estelares), y algunos garantizan un **módulo firma** desde su nivel mínimo: el laboratorio trae
siempre el banco de resistencias, la cabina del páramo el telégrafo y la bóveda la cerradura de rodillos.
El observatorio dibuja el laberinto como una carta estelar.
