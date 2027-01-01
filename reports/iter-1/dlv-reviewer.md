## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, antes de `send_output`.

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión independiente · iter-1

Revisión del cambio `openspec/changes/web-ocupacion-reservas-salas/` contra sus deltas (`room-occupancy`, `room-booking`, `list-page`) y `tasks.md`. Esta revisión sustituye a la anterior de este mismo iter-1: tres de sus hallazgos (H1, H3, H4) ya no se sostienen con el código actual.

## Evidencia ejecutada

- `node --test --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=spec` (salida a stdout, sin escribir en `reports/`): `tests 34 · pass 34 · fail 0`. Cobertura: `api.js` 100 %, `booking.js` 98,72 %, `list.js` 100 %, `occupancy.js` 100 %, `serve.js` 100 %. `src/app.js` no aparece.
- `grep "^SF:" reports/iter-1/coverage/lcov.info`: `api.js, booking.js, list.js, occupancy.js, serve.js`. `app.js` no está en el informe de cobertura.
- Lectura de `src/app.js` (101 líneas), `src/api.js`, `src/booking.js`, `src/list.js`, `src/occupancy.js`, `src/serve.js`, `scripts/build.mjs`, `deploy/kubernetes.yaml`, `Jenkinsfile`, `package.json` (sin `dependencies`).
- No se ha ejecutado el navegador ni se ha llamado a una API real; esos puntos se dan por verificados solo según lo que declaran QA y frontend, y no los he repetido.

## Estado de los hallazgos de la revisión anterior

- **H1 · AC-02 sin test: resuelto.** `test/room-occupancy.test.js:89-90` cubre `dayStatus(0, …)` → `noRoomsMessage` y `groupByRoom([], …)` → `[]`.
- **H3 · `createReservation` sin cobertura: resuelto.** `test/room-booking.test.js:61-70` comprueba método `POST`, `Content-Type: application/json` y el cuerpo; `:77` y `:85` cubren respuestas 201 no válidas.
- **H4 · `API_UPSTREAM` en el despliegue: resuelto en el repositorio.** `deploy/kubernetes.yaml` define `API_URL: __API_URL__`; `Jenkinsfile:73-76` aborta si `API_URL` no existe. Queda abierta la tarea 5.4 (datos por entorno), que no es un defecto de código.
- **M5 · Tareas:** `tasks.md` ya marca 2.2 y 4.2 como hechas; el estado de la tabla de sub-issues indica «en curso» y debe alinearse. Esto lo gestiona el motor, no bloquea.

## Hallazgos vigentes

### H2 · Lógica nueva de `src/app.js` sin test unitario (RNF-05) · bloquea

- **Dónde:** `src/app.js`, 101 líneas nuevas: `showDay` (l. 23-38), `clearErrors` / `showValidationErrors` (l. 40-55), el manejador de `submit` del formulario (l. 67-83), el botón «Recargar» (l. 64), el cambio de día (l. 58-62) y el control de peticiones obsoletas.
- **Regla:** `specs/room-booking/spec.md`, RNF-05: «Cada comportamiento nuevo MUST llegar con tests unitarios ejecutados por `npm test`». `CLAUDE.md`: «new behaviour arrives with unit tests».
- **Qué falla:** el flujo que une la API con el DOM no se ejecuta en `npm test`. `app.js` no está en `reports/iter-1/coverage/lcov.info`, así que AC-18 («cobertura ≥ 80 % del código nuevo según `reports/lcov.info`») se cumple solo porque el informe excluye el fichero.
- **Escenarios afectados solo con prueba manual:** AC-04 (cambio de día y «Recargar»), AC-11 (recarga de ocupación tras 201), AC-13 (conservación de datos en 409 en el propio formulario). Las piezas puras sí tienen test (`groupByRoom`, `requestGate`, `submitBooking`, `confirmationMessage`), pero la orquestación no.
- **Consecuencia:** una regresión en el cableado (por ejemplo, no llamar a `showDay` tras 201, o que un 409 vacíe el formulario) no la detecta ningún test.
- **Cambio pedido:** o bien extraer la orquestación a un módulo puro con `fetch`/DOM inyectados y cubrirla con `npm test`, o bien añadir un test de `app.js` con un DOM mínimo, e incluir `app.js` en la medición de cobertura. Después, volver a generar `reports/lcov.info` y comprobar ≥ 80 %.

## Menores (no bloquean)

- `openspec/specs/list-page/spec.md` sigue diciendo `GET /api/rooms`. Es un paso de archivado previo a la PR, ya listado en `tasks.md`.
- `reports/lcov.info` no existe en el árbol de trabajo (está en `.gitignore` y se genera con `npm test`); el AC-18 depende de ejecutarlo.
- Cabeceras de seguridad ausentes en `src/serve.js` (SEC-01 de `adlc-seguridad`).

## Sin comprobar

- Navegador a 360 px y API real (CORS, 400/404 reales): no repetidos en esta revisión.
- Despliegue real y validación del YAML con un parser.

VEREDICTO: KO
