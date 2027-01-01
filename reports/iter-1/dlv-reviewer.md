## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, antes de `send_output`.

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión independiente · web-ocupacion-reservas-salas (iter-1)

Revisado el diff `git diff bbbd77c HEAD` (26 ficheros de código y specs) contra `openspec/changes/web-ocupacion-reservas-salas/` (specs, tasks.md, design.md). Consumidos: `adlc-criterios` (AC-01 a AC-19), `dlv-informe-tests`, `adlc-seguridad` y `adlc-frontend`. Brain: `get_related_intents` vacío; no hay repositorios cargados en el space.

## Verificado y correcto

- `npm test`: 27 pasan, 0 fallan (`tests 27 / pass 27 / fail 0`).
- `package.json` y `package-lock.json` sin cambios: RNF-04 y AC-17 cumplidos.
- Escapado: `roomCard` y `fillRoomSelect` escapan; `errors` y confirmación van por `textContent`; `src/api.js` valida salas y reservas (AC-09, AC-10).
- Mapa de respuestas de `submitBooking`: 201, 409, 400, 404, red y 5xx traducidos (AC-13, AC-15, AC-16; RF-06).
- `scripts/build.mjs` escribe `apiUrl` desde `API_URL` con el valor por defecto (AC-08).
- `src/serve.js` ya no reenvía `/api/*` (test de 404 en `test/serve.test.js`).

## Hallazgos que piden cambios

**H1 · AC-02 sin test (spec: «Validación: test/room-occupancy.test.js»).** No hay ningún test de lista vacía. La decisión vive en `src/app.js:43` (`noRoomsMessage`), que ningún test importa. Consecuencia: una regresión en la lista vacía pasa `npm test`. Corrección: mover la decisión a una función pura (p. ej. en `src/list.js`) y testearla.

**H2 · RNF-05 incumplido para `src/app.js`.** El requisito exige tests unitarios para cada comportamiento nuevo. `src/app.js` tiene unas 118 líneas nuevas sin test, y como ningún test lo importa, no aparece en `reports/lcov.info` (solo `api.js`, `booking.js`, `list.js`, `occupancy.js` y `serve.js`). El 80 % comprobado no incluye el flujo que más se puede romper: AC-04 (descarte de respuestas antiguas con `latestRequest`), AC-11 (confirmación y recarga) y AC-13 (datos conservados tras 409). Hoy solo está verificado a mano. Corrección: extraer la lógica de `showDay` y del envío a funciones puras testeables, o testear `app.js` con un DOM simulado.

**H3 · `createApi.createReservation` sin cobertura (`src/api.js:58-66`).** Las líneas 59-65 no se ejecutan en ningún test, y `48-49` (respuesta que no es JSON) tampoco. AC-12 se prueba con un sustituto de `createReservation`, así que no se comprueba el `POST` real: método, `Content-Type: application/json`, cuerpo serializado ni el rechazo de un 201 con cuerpo inválido. Corrección: test con `fetch` inyectado que verifique esas cuatro cosas.

**H4 · Despliegue sin `API_URL` (`deploy/kubernetes.yaml:46-47`).** Sigue definiendo `API_UPSTREAM: http://salas-api:3000`, una variable del proxy retirado, y no define `API_URL`. La imagen se construye con el valor por defecto `http://localhost:3000`, que el navegador del usuario no puede alcanzar; ningún test ni el `smoke-test.sh` lo detecta. Corrección: sustituir por `API_URL` con la dirección pública de la API en cada entorno. Coincide con SEC-03 de `adlc-seguridad`.

**M5 · Seguimiento de tareas inconsistente.** `tasks.md` deja 2.2 y 4.2 sin marcar (la tabla del intent las da «en curso») y marca 6.1 como hecha. 4.2 sí tiene evidencia en `dlv-informe-tests` (`mode=day500`), pero no está anotada en la tarea. Corrección: cerrar H1 y anotar la evidencia de 4.2 antes de marcarlas.

## Hallazgos menores (no bloquean)

- `booking-status` («Reserva confirmada…») no se limpia al cambiar de día; puede mostrar una confirmación de otro día (`dlv-informe-tests`, punto 1). No contradice AC-11.
- `openspec/specs/list-page/spec.md` aún dice `GET /api/rooms`. Es lo esperado hasta archivar el cambio; archivarlo antes de la PR.
- Cabeceras de seguridad ausentes en `src/serve.js` (SEC-01 de `adlc-seguridad`).

## Lo que no se ha podido comprobar

- Comportamiento con la API real (CORS, formato de errores 400 y 404): solo hay API simulada.
- Node 24 (el proyecto pide `>=24`; el entorno tiene v22).
- Ningún despliegue real: H4 se confirma por lectura del manifiesto, no por ejecución.

## Veredicto

VEREDICTO: KO

Requested changes: H1, H2, H3 y H4; M5 como parte del cierre de tareas. Los menores pueden ir en la misma iteración.
