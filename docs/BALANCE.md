# Balance de CORTE LIMPIO

> **Advertencia honesta:** todos estos números son una primera estimación. Los valores reales
> solo se ajustan **jugando** con personas de verdad, por llamada, y anotando cuánto tiempo sobró.
> Este documento explica de dónde salen y cómo recalibrarlos.

## Principio

Cada nivel **reduce la proporción entre el tiempo disponible y la cantidad de cosas por resolver**.
La cantidad de cosas se mide con la **carga**: la suma de los pesos de los módulos normales.

```
tiempo = carga × s_nivel + (capas − 1) × 30 s + (núcleo ? 45 s : 0)      (redondeado a múltiplos de 15 s)
```

- `s_nivel` (segundos por unidad de carga) es **estrictamente decreciente**: lo comprueba `tests/partida.test.js`.
- Las tapas de tornillos suman 30 s por capa extra; el núcleo suma 45 s.
- Los needies (válvula, condensador) **no suman tiempo**: son presión pura.
- Cada error acelera el reloj (×1,15 en nivel 3, ×1,25 en 4 y 5) y la aceleración se acumula.

Todo vive en `data/dificultades.json`; el código no tiene ningún número de balance escrito a mano.

## Pesos de los módulos

| Módulo | Peso | Nivel mín. | Por qué |
|---|---|---|---|
| Cableado | 1 | 1 | Una lectura y una decisión. |
| Pulsador | 1 | 1 | Corto, pero exige mirar el reloj al soltar. |
| Teclado de glifos | 2 | 1 | Describir símbolos inventados toma tiempo. |
| Pantalla de homófonos | 2 | 2 | 3–4 etapas y palabras que se confunden al oído. |
| Registro de etapas | 2 | 2 | 5 etapas con memoria; un error lo reinicia. |
| Laberinto ciego | 2 | 2 | Muchos pasos dictados uno a uno. |
| Banco de resistencias | 2 | 3 | Leer 12 bandas y hacer una cuenta. |
| Telégrafo | 2 | 3 | Hay que esperar la palabra completa en Morse. |
| Cerradura de rodillos | 2 | 3 | Dictar 30 letras, aunque se puede cortar antes. |
| Válvula (needy) | 0 | 3 | Presión: no suma tiempo. |
| Condensador (needy) | 0 | 4 | Presión: no suma tiempo. |
| Núcleo | 0 (+45 s) | 3 | Su tiempo va como extra fijo. |

## Tabla final

| Nivel | Nombre | Módulos | Capas | Needies | s/carga | Errores | Aceleración | Rango de carga |
|---|---|---|---|---|---|---|---|---|
| 1 | Aprendiz | 3 | 1 | 0 | 75 s | 3 | no | 3–5 |
| 2 | Técnico | 5 | 2 | 0 | 55 s | 3 | no | 6–10 |
| 3 | Especialista | 7 + núcleo | 2 | 1 | 40 s | 2 | ×1,15 | 10–14 |
| 4 | Veterano | 9 + núcleo | 3 | 1–2 | 31 s | 2 | ×1,25 | 14–18 |
| 5 | Sin margen | 11 + núcleo | 3 | 2 | 24 s | 1 | ×1,25 | 18–22 |

La lectura es de 2:00 en todos los niveles. Desde el nivel 4 hay fe de erratas (1 o 2) y párrafos
censurados (1 o 2 módulos), que le cuestan tiempo al Indicador dentro de la lectura.

## Lo que sale de verdad (600 bombas por nivel, simuladas)

| Nivel | Carga (mín / media / máx) | Tiempo total (mín / media / máx) |
|---|---|---|
| 1 | 3 / 4,0 / 5 | 3:45 / 5:00 / 6:15 |
| 2 | 8 / 8,6 / 10 | 7:45 / 8:23 / 9:45 |
| 3 | 12 / 12,7 / 14 | 9:15 / 9:45 / 10:30 |
| 4 | 16 / 16 / 16 | 10:00 |
| 5 | 18 / 19,6 / 20 | 9:00 / 9:32 / 9:45 |

Notas:

- En el nivel 4 la carga siempre es 16 porque las 9 piezas salen de un catálogo de 9 tipos normales
  y el generador agota la bolsa antes de repetir. Si se agregan módulos nuevos, eso cambia solo.
- El nivel 5 tiene **menos** tiempo total que el 4 con **más** cosas: es lo que pide el principio.
- Para reproducir la tabla: `node tests/ayudas/medir-balance.mjs 600`.

## Cómo recalibrar después de jugar

1. Jueguen al menos 3 partidas por nivel con el mismo equipo y anoten en el informe el tiempo que sobró
   y los errores (el informe final ya los muestra).
2. Si en un nivel **siempre** sobra más del 40 % del tiempo, bajen `segPorCarga` de ese nivel un 10 %.
   Si casi nunca terminan, súbanlo un 10 %. Mantengan la escala estrictamente decreciente (el test falla si no).
3. Si un módulo concreto se siente mucho más largo que los de su mismo peso, súbanle el peso a 3 en
   su `index.js`; el tiempo se recalcula solo.
4. Si los needies resultan imposibles junto con el resto, ajusten sus constantes:
   válvula (`ACTIVA_MS`, descanso 40–70 s) y condensador (`SUBIDA_MS`, `BAJADA_MS`).
5. Cualquier cambio de reglas (no de tiempos) obliga a subir `VERSION_REGLAS` en `src/version.js`
   para que los manuales viejos no se mezclen con bombas nuevas.
