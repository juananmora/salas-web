# Tasks: Mostrar aviso cuando la API de salas no responde

Slug: mostrar-aviso-api-no-responde
Iteración: iter-2

Fuentes: [[adlc-prd]] (RF-01 a RF-04, RNF-01 a RNF-03), [[adlc-criterios]] (AC-01 a AC-10) y `specs/api-unavailable-notice/spec.md`. Decisiones de diseño en `design.md`.

Nota de nombres: los tests de este cambio llevan el prefijo «AVISO AC-xx» para no chocar con los ids AC-xx de `web-ocupacion-reservas-salas`.

## 1. Límite de tiempo y clasificación de fallos en la API

- [x] 1.1 `src/api.js`: `request` cancela la petición con `AbortController` a los 8 s (constante única) y traduce el `AbortError` a `ApiError('network')`; no reintenta (RF-03, RF-01, RNF-03) (AC-06, AC-10)
  - Verificación: `test/api.test.js` con `fetchImpl` inyectado y temporizador simulado: una petición sin respuesta se rechaza con `ApiError` de tipo `network` a los 8 s, y `fetchImpl` se llama una sola vez.
- [x] 1.2 `test/api.test.js`: casos de fallo de red (AC-01), 5xx (AC-02), 4xx (AC-07) y tiempo de espera (AC-06) con su estado conservado en `ApiError` (RF-01, RF-03, RF-04) (AC-01, AC-02, AC-06, AC-07)
  - Verificación: `npm test` pasa y los cuatro casos «AVISO AC-xx» aparecen en `reports/junit.xml`.

## 2. Aviso destacado en la pantalla

- [x] 2.1 `src/list.js`: función `outageNotice(error, apiUrl)` que devuelve el HTML del aviso con la URL base escapada para `network` y `http` 5xx, y `null` para 4xx, datos inválidos u otros errores (RF-01, RF-04, RNF-01) (AC-01, AC-02, AC-07, AC-08)
  - Verificación: `test/list.test.js`: red y 5xx devuelven aviso con la URL base; 4xx y `invalid` devuelven `null`; una URL base con `<img>` queda como `&lt;img`.
- [x] 2.2 `public/index.html` y `public/styles.css`: elemento `#outage` con `role="alert"`, separado de `#status` (que conserva `role="status"`), oculto por defecto, con estilo destacado (RF-02) (AC-04)
  - Verificación: `test/style.test.js` comprueba que `#outage` tiene `role="alert"`, que `#status` conserva `role="status"` y que existe la regla CSS de `#outage`.
- [ ] 2.3 `src/app.js`: `showDay` escribe en `#outage` el resultado de `outageNotice` en el `catch` y lo vacía al completar una carga correcta; `submitBooking` no toca `#outage` (RF-01, RF-02, RF-04) (AC-03, AC-05)
  - Verificación: la decisión de mostrar o no el aviso está en `outageNotice` (test 2.1); el cableado de `app.js` no tiene tests automáticos. AC-03 y AC-05 se comprueban a mano en el navegador con la API simulada (tarea 4.1).

## 3. Cobertura y restricciones

- [x] 3.1 Cobertura de líneas de al menos 80 % en el código nuevo (`request` con tiempo de espera y `outageNotice`) (RNF-02) (AC-09)
  - Verificación: `npm test` en verde y `reports/lcov.info` con ≥ 80 % de líneas en el código nuevo.
- [x] 3.2 Sin dependencias de runtime nuevas y sin reintento automático (RNF-03) (AC-10)
  - Verificación: `package.json` sin bloque `dependencies` nuevo; `src/api.js` sin bucle de reintento (inspección del diff).

## 4. Verificación de integración

- [ ] 4.1 Comprobación manual en el navegador con una API simulada de AC-03 (fallo de `POST /reservations` sin aviso de no responde) y AC-05 (recuperación: el aviso desaparece tras una carga correcta) (RF-02, RF-04) (AC-03, AC-05). AC-01, AC-02 y AC-06 quedan cubiertos por tests automáticos (tareas 1.2 y 2.1)
  - Verificación: capturas en `reports/iter-2/capturas/` y resultados en `reports/iter-2/`; `npm test` en verde antes de la captura.

## Workflow follow-up

- Rebasar sobre `web-ocupacion-reservas-salas` (RF-06, mismo `src/list.js` y `src/app.js`) o acordar el orden con la persona que aprueba la PR.
- Confirmar en la gate el valor de 8 s (A1) y el texto y la posición definitivos del aviso (A2).
- Archivar el cambio en `openspec/specs/` antes de la pull request.
