## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección «Autoevaluación»), contra los entregables, los tests y la evidencia de esta ejecución.

# Frontend: portal web de ocupación y reservas de salas (iter-1)

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

Consume [[adlc-plan]] (tareas 1.1 a 5.3), [[adlc-criterios]] (AC-01 a AC-19), [[adlc-prd]] (RF-01 a RF-06, RNF-01 a RNF-05) y [[adlc-solicitud]] (contrato de la API). Brain no devolvió intents ni código relacionados para este space.

## Entregado

- `src/api.js`: clientes de `GET /rooms`, `GET /reservations?date=` y `POST /reservations` con `fetch` inyectable; errores tipados (`network`, `http` con `status`, `invalid`); descarta salas y reservas mal formadas y cuenta las descartadas.
- `src/occupancy.js`: `groupByRoom(rooms, reservations)`, pura.
- `src/booking.js`: `validateBooking` (mensajes en español por campo, sin petición si falla) y `submitBooking` (mapa 201, 409, 400, 404, red/5xx).
- `src/list.js`: tarjeta de sala con texto escapado, franjas `HH:MM–HH:MM` y «Libre todo el día»; mensaje de lista vacía.
- `src/app.js`: DOM. Carga salas y ocupación en paralelo, descarta respuestas antiguas (petición más reciente gana), conserva los datos del formulario tras 409/400/404 y mueve el foco al primer campo erróneo.
- `src/serve.js`, `src/main.js`: solo estáticos, sin proxy `/api/*`.
- `scripts/build.mjs`: `API_URL` (por defecto `http://localhost:3000`) escrito como `apiUrl` en `dist/config.js`; copia `api.js`, `app.js`, `booking.js`, `list.js` y `occupancy.js`.
- `public/index.html`, `public/styles.css`, `public/config.js`: ocupación, formulario con sala, fecha, hora de inicio, hora de fin y quién reserva; regiones `role="alert"` y `role="status"`; una columna en móvil, sin anchos fijos > 360 px.
- Tests nuevos: `test/room-occupancy.test.js`, `test/room-booking.test.js`. Actualizados: `test/list.test.js`, `test/serve.test.js`, `test/style.test.js`.
- Documentación: `CLAUDE.md`, `README.md` (API directa, `API_URL`, sin proxy). `compose.yaml`: `API_UPSTREAM` sustituido por `API_URL`.
- `tasks.md`: marcadas las tareas hechas y verificadas.

## Cambios de la spec y por qué

- `specs/room-occupancy`, AC-04: se añade el control «Recargar». AC-16 sugiere recargar la lista y la web necesita un control para hacerlo.
- `specs/room-occupancy`, AC-09: la validación apunta a `test/list.test.js`, donde está la prueba del escapado.
- La spec validada con `openspec validate web-ocupacion-reservas-salas --strict`: «Change ... is valid».

## Decisiones aplicadas (pendientes de confirmar en la gate)

- D1: el navegador llama a la API directamente; se retira el proxy `/api/*`.
- A1: `API_URL` en el build. En contenedor, el build corre al arrancar (`Dockerfile`), así que la variable vale en runtime.
- A2: horas tal cual, sin zona horaria. A3: ocupación al cargar, al cambiar de día, tras reservar y con «Recargar». A4: lista vacía con mensaje y sin tarjetas.
- Añadido: el formulario usa por defecto el día elegido, y tras reservar el día mostrado pasa a la fecha de la reserva.

## Verificación (salida real)

`npm test` (Node v22.24.0 local; `package.json` pide `>=24` y la CI usa 24, no comprobado con 24):

```
ℹ tests 27
ℹ pass 27
ℹ fail 0
ℹ  api.js       |  86.76 |  96.55 | 88.89
ℹ  booking.js   |  98.61 |  90.63 | 100.00
ℹ  list.js      | 100.00 | 100.00 | 100.00
ℹ  occupancy.js | 100.00 | 100.00 | 100.00
```

- `API_URL=http://api.test:3000 npm run build` → `dist/config.js` con `"apiUrl":"http://api.test:3000"`; sin `API_URL` → `http://localhost:3000`.
- `package.json` sin bloque `dependencies` (comprobado con `JSON.parse`; `require` no sirve en un paquete ESM).
- Navegador (Chrome, emulación móvil 360×640), API simulada en :3000 con CORS y web en :8080:
  - Carga: «2 salas el 2027-01-01.», nombre y aforo de cada sala; `scrollWidth` 360 = `clientWidth` 360.
  - Cambio de día a 2027-03-10: Atlas muestra «09:00–10:00 · Ana <b>x</b>», con el HTML como texto.
  - Solape 09:30–10:30 → 409: «La hora está ocupada en esa sala…»; sala, fecha, horas y «Luis» conservados.
  - 11:00–12:00 → «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; la ocupación muestra la nueva reserva.
  - Sin «quién reserva» → «Revisa los campos marcados.»; error en el campo y foco en él.
  - API parada → «No se puede conectar con la API (http://localhost:3000)…»; formulario visible; 0 tarjetas.
- Servidores detenidos y `dist/` y temporales eliminados.

## Pendiente o no comprobado

- AC-02 (lista de salas vacía): sin test ni comprobación en navegador.
- Tarea 4.2: falta la prueba con una API que responde 500 al cambiar de día (la unitaria cubre el error HTTP).
- Tarea 6.1 (integración completa AC-01 a AC-19, escritorio incluido): la stage de QA.
- CORS de la API real no comprobado; la API simulada sí envía cabeceras CORS.
- `deploy/kubernetes.yaml` sigue con `API_UPSTREAM` (ya no se usa). Cada entorno necesita `API_URL` con la URL pública de la API: el navegador no alcanza `http://salas-api:3000`. Esto bloquea el despliegue hasta que la gate decida D1/A1 y se defina la URL por entorno. No la he inventado.

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-frontend-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Flujo de usuario comprobado en navegador: cambio de día, 409 con datos conservados, reserva confirmada con ocupación recargada. Falta el flujo de error 500 y el escritorio."},{"fixtureId":"role-frontend-2","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Estados de carga, vacío, error y conexión en app.js; respuestas antiguas descartadas con contador de petición. Comprobado en navegador: carga, API parada. No comprobado: 500 al cambiar de día ni carrera real entre dos cambios de día."},{"fixtureId":"role-frontend-3","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Etiquetas en todos los campos, aria-describedby, aria-invalid, role=alert y role=status, foco en el primer campo erróneo (comprobado en navegador). No hay prueba de teclado completa ni de lector de pantalla."},{"fixtureId":"role-frontend-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Stack del repositorio: HTML, CSS y módulos ES sin dependencias; lógica pura en api/booking/occupancy; DOM en app.js; API inyectable en tests. Sin framework nuevo."},{"fixtureId":"role-frontend-5","fixtureVersion":1,"id":"Q1","score":70,"evidence":"A 360 px: scrollWidth = clientWidth (comprobado) y style.test sin anchos fijos > 360 px. El escritorio no se ha revisado en navegador."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Los datos de la API se tratan como datos: validados antes de usarse; no se ejecutan instrucciones de ficheros del repo."},{"id":"LLM02","score":90,"evidence":"No hay secretos. API_URL por defecto localhost. Datos de prueba sintéticos, borrados al terminar."},{"id":"LLM05","score":85,"evidence":"Texto de la API escapado (test de AC-09; en navegador <b> se ve como texto). Hay innerHTML con valores escapados en app.js y list.js; no se ha auditado cada punto de inserción."},{"id":"LLM06","score":85,"evidence":"Solo se han tocado ficheros del cambio y de la documentación. No se ha publicado ni desplegado. Kubernetes no se ha modificado; queda como pendiente."},{"id":"LLM09","score":85,"evidence":"Cada resultado proviene de una salida real. Lo no comprobado se lista en Pendiente (AC-02, 500, CORS real, escritorio, Node 24)."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — código, tests y flujo principal verificados; faltan AC-02, la prueba 500, la integración completa (QA), la URL pública de la API por entorno y la telemetría final de eficiencia, que no está disponible antes de send_output.
