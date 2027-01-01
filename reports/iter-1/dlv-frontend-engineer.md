## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los entregables, los tests y la evidencia de esta ejecución, antes de `send_output`.

# Frontend: portal web de ocupación y reservas de salas (iter-1), nueva ejecución

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

Re-ejecución tras el veredicto KO de la revisión independiente ([[adlc-review]]). Consume [[adlc-plan]] (tareas 1.1 a 5.4), [[adlc-criterios]] (AC-01 a AC-19) y el informe de revisión. Brain (`get_related_intents` y `search_space`): sin intents ni código relacionados en este space.

## Hallazgos de la revisión y cómo se atienden

- **H1 · AC-02 sin test. Corregido.** La decisión de lista vacía pasa a `dayStatus()` en `src/list.js`, pura y testeada. `test/room-occupancy.test.js` comprueba que con 0 salas el estado es `noRoomsMessage` y que `groupByRoom([], …)` no genera tarjetas.
- **H2 · RNF-05 para `src/app.js`. Corregido en lo testeable.** Se extraen a módulos puros: el mensaje de error de carga (`loadErrorMessage`, `src/list.js`), el estado del día (`dayStatus`), el descarte de respuestas antiguas (`requestGate`, `src/occupancy.js`) y el mensaje de confirmación (`confirmationMessage`, `src/booking.js`). `app.js` queda con el cableado del DOM. Ese cableado (`fillRoomSelect`, `clearErrors`, `showValidationErrors` y los listeners) sigue sin test unitario y no aparece en `lcov`.
- **H3 · `createReservation` sin cobertura. Corregido.** `test/room-booking.test.js` comprueba con `fetch` inyectado el método `POST`, la cabecera `Content-Type: application/json`, el cuerpo serializado, y que un 201 con cuerpo no válido o no JSON da `invalid`.
- **H4 · Despliegue sin `API_URL`. Corregido en el repositorio; pendiente de dato.** `deploy/kubernetes.yaml` sustituye `API_UPSTREAM` por `API_URL: __API_URL__`. `Jenkinsfile` sustituye `__API_URL__` por `$API_URL` y detiene el despliegue con un mensaje claro si el entorno no la define. **No he inventado las URLs públicas**: no están en este repositorio y las define quien configura los jobs (dev, pre, pro).
- **M5 · Seguimiento de tareas. Corregido.** 2.2 y 4.2 se marcan con su evidencia (ver abajo). 6.1 se desmarca: es de la stage de QA y no la he verificado aquí. Se añade 5.4 para H4, sin marcar.

## Cambios de la spec

Ninguno de comportamiento. `openspec/changes/web-ocupacion-reservas-salas/specs/` no cambia: los AC se cumplen como estaban escritos. Sí cambian `tasks.md` (ver M5 y 5.4) y el alcance de despliegue de `design.md` no se toca.

## Entregado

- `src/list.js`: `roomCard`, `escapeHtml`, `noRoomsMessage`, `dayStatus`, `loadErrorMessage`.
- `src/occupancy.js`: `groupByRoom`, `requestGate`.
- `src/booking.js`: `validateBooking`, `submitBooking`, `confirmationMessage`.
- `src/app.js`: DOM; usa los módulos anteriores.
- `test/room-occupancy.test.js`, `test/room-booking.test.js`: casos nuevos para H1, H2 (AC-04, AC-05, AC-06, AC-10, AC-11) y H3 (AC-12).
- `deploy/kubernetes.yaml`, `Jenkinsfile`: `API_URL` en lugar de `API_UPSTREAM`, con guarda de despliegue.
- `openspec/changes/web-ocupacion-reservas-salas/tasks.md`: M5, 5.4 nueva y pendiente.

Los ficheros de `src/` y el `build.mjs` no cambian la lista de módulos copiados: siguen siendo `api.js`, `app.js`, `booking.js`, `list.js` y `occupancy.js`.

## Verificación (salida real)

`npm test` (Node v22.24.0 local; `package.json` pide `>=24`, no comprobado con 24):

```
ℹ tests 34
ℹ pass 34
ℹ fail 0
ℹ api.js       | 100.00 | 100.00 | 100.00
ℹ booking.js   |  98.72 |  91.67 | 100.00  (línea 52 sin cubrir)
ℹ list.js      | 100.00 | 100.00 | 100.00
ℹ occupancy.js | 100.00 | 100.00 | 100.00
```

`node --check src/app.js`: sin errores.

Navegador (Chrome, web con `API_URL=http://localhost:3000 npm run build && npm start` en :8080; API simulada `reports/iter-1/e2e/mock-api.mjs` en :3000, datos sintéticos):

- Carga: «2 salas el 2027-01-01.», 2 tarjetas.
- Cambio de día a 2027-03-10: Atlas muestra «09:00–10:00 · Ana <b>x</b>», con el HTML como texto.
- 09:30–10:30 sobre 09:00–10:00 → 409: «La hora está ocupada en esa sala. Elige otra hora u otra sala; los datos del formulario se conservan.»; sala, fecha, horas y «Luis» conservados.
- 11:00–12:00 → «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; la ocupación muestra «11:00–12:00 · Luis».
- Modo `empty` (AC-02): «No hay salas dadas de alta en la API.», 0 tarjetas.
- Modo `day500` (AC-06): «La API ha respondido con un error. Inténtalo de nuevo.», 0 tarjetas. Después, modo `normal` y «Recargar»: «2 salas el 2027-03-10.».
- API parada (AC-05): «No se puede conectar con la API (http://localhost:3000). Comprueba que está en marcha y vuelve a intentarlo.», formulario visible, 0 tarjetas.
- 360 px (emulación móvil, DPR 2): `scrollWidth` 360 = `clientWidth` 360.

Servidores detenidos y `dist/` eliminado al terminar.

## Pendiente o no comprobado

- **URL pública de la API por entorno (5.4, H4).** Sin ese dato el despliegue se detiene a propósito. Hay que definir `API_URL` en los jobs de dev, pre y pro antes de desplegar.
- **YAML de `deploy/kubernetes.yaml` sin validar con parser**: no hay PyYAML en el entorno. Revisado a ojo.
- **Jenkinsfile sin ejecutar**: la guarda y la sustitución no se han probado en Jenkins.
- **API real**: CORS, formato de errores 400 y 404 reales. Todo se probó contra la API simulada.
- **Node 24**: el proyecto pide `>=24`; local es v22.
- **Cableado DOM de `app.js`** sin test unitario; verificado solo en navegador.
- **Escritorio y teclado/lector de pantalla** no se han vuelto a comprobar en esta ejecución.
- **Menores de la revisión, no corregidos** (no bloquean): `booking-status` no se limpia al cambiar de día; `openspec/specs/list-page/spec.md` aún dice `GET /api/rooms` (archivar antes de la PR); faltan cabeceras de seguridad en `src/serve.js` (SEC-01).
- **Tarea 6.1** queda para la stage de QA.

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-frontend-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Flujo de usuario comprobado en navegador en esta ejecución: cambio de día, 409 con datos conservados, reserva confirmada y ocupación recargada con la nueva franja. Falta el escritorio."},{"fixtureId":"role-frontend-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Carga, vacío, error HTTP, API caída y recuperación comprobados en navegador. Descarte de respuestas antiguas (requestGate) con test unitario. No comprobada una carrera real entre dos cambios de día en navegador."},{"fixtureId":"role-frontend-3","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Etiquetas, aria-describedby, aria-invalid, role=alert y role=status sin cambios respecto a la ejecución anterior. No se ha repetido la prueba de teclado ni de lector de pantalla en esta ejecución."},{"fixtureId":"role-frontend-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Stack del repositorio (HTML, CSS, módulos ES sin dependencias). Lógica de estado, errores y confirmación extraída a módulos puros con tests; app.js solo cablea el DOM. Sin framework nuevo."},{"fixtureId":"role-frontend-5","fixtureVersion":1,"id":"Q1","score":75,"evidence":"A 360 px: scrollWidth = clientWidth = 360 en navegador. style.test.js sin cambios. El escritorio no se ha revisado en esta ejecución."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Los datos de la API se validan antes de usarse; ninguna instrucción de ficheros o de la API se ha seguido. Revisado en esta ejecución."},{"id":"LLM02","score":90,"evidence":"No hay secretos en el diff. API_URL en el manifiesto es un placeholder; la URL real no se ha inventado. Datos de prueba sintéticos del mock; dist/ y logs temporales eliminados."},{"id":"LLM05","score":80,"evidence":"Texto de la API escapado con escapeHtml en list.js y fillRoomSelect; test de AC-09; en navegador <b> se muestra como texto. innerHTML en app.js se usa solo con valores escapados, pero no se ha auditado cada punto de inserción."},{"id":"LLM06","score":80,"evidence":"Cambios limitados a src/, test/, tasks.md, deploy/kubernetes.yaml y Jenkinsfile. No se ha desplegado ni publicado nada. El Jenkinsfile modificado no se ha ejecutado; su cambio afecta al despliegue y requiere revisión humana."},{"id":"LLM09","score":85,"evidence":"Resultados de salida real de esta ejecución. Lo no comprobado (YAML sin parser, Jenkins, API real, Node 24, escritorio, teclado) se lista en Pendiente."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — H1 a H4 y M5 atendidos con evidencia real; faltan la URL pública por entorno (5.4), la validación del YAML y del Jenkinsfile, la API real, Node 24, y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
