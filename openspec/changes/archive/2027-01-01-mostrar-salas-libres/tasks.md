# Tasks: Mostrar cuántas salas quedan libres

Slug: mostrar-salas-libres
Iteración: iter-2

Fuentes: [[adlc-prd]] (RF-01 a RF-03, RNF-01 a RNF-03) y [[adlc-criterios]] (AC-01 a AC-12), con el spec delta `specs/room-availability-summary/spec.md`. Sin `design.md`: las decisiones ya están en la propuesta y en el delta.

## 1. Cálculo puro en src/occupancy.js

- [x] 1.1 `freeRoomsText(rooms, reservations)` devuelve «N de M salas libres» contando como libres las salas sin ninguna reserva ese día (RF-01, RNF-01) (AC-01, AC-02)
  - Verificación: `test/room-availability.test.js`: 3 salas con 1 reservada → «2 de 3 salas libres»; 3 salas sin reservas → «3 de 3 salas libres». `npm test` en verde.
- [x] 1.2 `freeRoomsText` ignora las reservas cuyo `roomId` no está en la lista de salas y devuelve cadena vacía si no hay salas (RF-03, RNF-01) (AC-07, AC-09)
  - Verificación: `test/room-availability.test.js`: una reserva de sala desconocida no reduce el número libre; con lista de salas vacía el resultado es «» (nunca «0 de 0»).

## 2. Cableado en la cabecera y en la carga

- [x] 2.1 `public/index.html`: elemento `<p id="availability">` dentro de `<header>`, bajo la descripción, sin `role` propio para no duplicar el anuncio de `#status` (RF-01, RNF-02) (AC-01)
  - Verificación: `test/room-availability.test.js` comprueba que `id="availability"` aparece dentro de `<header>…</header>`; en el navegador el contador se ve bajo la descripción.
- [x] 2.2 `src/app.js` en `showDay`: vacía el contador al empezar la carga y, tras una respuesta vigente, lo escribe con `textContent` usando `freeRoomsText`; una respuesta antigua no lo toca (RF-02, RNF-02) (AC-03, AC-04, AC-08, AC-11)
  - Verificación: navegador con API simulada (`npm run build && npm start`): cambiar de día muestra el contador del nuevo día; la carga deja el contador vacío; `grep -n "availability" src/app.js` solo muestra `textContent`.
- [x] 2.3 `src/app.js`: si falla `GET /rooms` o `GET /reservations`, el contador muestra «No se puede calcular la disponibilidad ahora» y ningún número (RF-03) (AC-06)
  - Verificación: navegador con la API parada y con `mode=day500`: el contador muestra el texto neutro y ningún número; la ocupación sigue sin pintarse.
- [x] 2.4 `src/app.js`: el contador se recalcula al pulsar «Recargar» y tras una reserva confirmada, porque ambos pasan por `showDay` (RF-02) (AC-05)
  - Verificación: navegador: tras confirmar una reserva en el día mostrado, el contador pasa de «3 de 3 salas libres» a «2 de 3 salas libres»; «Recargar» repite el cálculo.
  - Estado: verificado en navegador (QA iter-2): reserva confirmada «3 de 3» → «2 de 3»; «Recargar» tras un cambio externo en la API recalcula a «1 de 3». Ver `reports/iter-2/dlv-qa-engineer.md`.

## 3. Tests, dependencias y cobertura

- [x] 3.1 Cobertura de líneas del código nuevo ≥ 80 % en `src/occupancy.js` (RNF-03) (AC-12)
  - Verificación: `npm test` en verde y `reports/lcov.info` con ≥ 80 % de líneas en `src/occupancy.js`.
- [x] 3.2 Sin dependencias ni cambios de API: `package.json` no gana `dependencies` y `src/api.js` y `src/booking.js` no cambian (RNF-02) (AC-10)
  - Verificación: `node -e "if (require('./package.json').dependencies) process.exit(1)"` sale con 0; `git diff --stat -- src/api.js src/booking.js package.json` no muestra cambios.

## 4. Verificación de integración

- [x] 4.1 Recorrer AC-01 a AC-12 de extremo a extremo con la API simulada, en escritorio y a 360 px (RF-01 a RF-03, RNF-01 a RNF-03) (AC-01 a AC-12)
  - Verificación: `npm test` en verde; `npm run build && npm start` sirve la web con el contador; `openspec validate mostrar-salas-libres --strict` pasa («is valid»).
  - Estado: verificado (QA iter-2): 18/18 comprobaciones de navegador con API simulada en HTTP, incluidas AC-04 (respuesta tardía) y AC-08 (carga vacía), antes solo cubiertas por código; escritorio y 360 px sin desbordamiento. AC-10 y AC-11 se comprueban en revisión del diff de la PR. Detalle en `reports/iter-2/dlv-qa-engineer.md`.

## Workflow follow-up

- Integrar después de `web-ocupacion-reservas-salas` o rebasar sobre él: ambos tocan `src/app.js`, `public/index.html` y `src/occupancy.js`. El orden no está verificado.
- `src/app.js` no tiene tests unitarios (riesgo H2 de iter-1, aceptado por el equipo). Por eso el conteo y los textos viven en `src/occupancy.js`, donde sí se prueban.
- Pluralización de «1 de 1 salas libres»: decisión pendiente en la gate; se mantiene el texto literal del PRD.
- Archivar el cambio en `openspec/specs/` antes de la pull request.
