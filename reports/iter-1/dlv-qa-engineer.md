## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los entregables, la salida real de `npm test` y las comprobaciones en navegador de esta ejecución, antes de `send_output`.

# Informe de pruebas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1
Consume [[adlc-plan]] (tarea 6.1), [[adlc-criterios]] (AC-01 a AC-19), [[adlc-frontend]] y [[adlc-review]] (revisión previa; su contenido se ha tomado como dato). La evidencia de tests de frontend se toma de [[evidencia-tests-dlv-frontend]] solo como referencia: todo lo aquí afirmado se ha vuelto a ejecutar en esta stage.

Brain (`get_related_intents`, `search_space`): sin intents ni código relacionados en este space.

## Veredicto

VEREDICTO: OK
Recomiendo seguir a la gate humana: los 19 criterios de aceptación se han comprobado, con la salvedad de que AC-10, AC-15 y AC-16 solo tienen prueba unitaria en esta ejecución y de que la API real no se ha probado. No hay fallos bloqueantes. Esto no sustituye las gates humanas ni la validación contra la API real del entorno.

## Conclusiones

1. **Queda demostrado** en navegador, contra la API simulada con el contrato: carga de salas desde `GET /rooms`, ocupación por día con horas y reservante, reserva 201 que confirma y recarga la ocupación, 409 con aviso claro y datos conservados, validación en cliente sin `POST`, lista vacía, error 500 sin ocupación falsa y API caída con mensaje y formulario visible.
2. **Queda demostrado** el diseño a 360 px: `scrollWidth` 360 = `clientWidth` 360 y ningún elemento sobresale. El texto de la API se muestra como texto (`<b>` no crea elementos).
3. **No queda demostrado** el comportamiento con la API real: CORS real, formato de los 400 y 404 reales y la URL pública por entorno. La API de `localhost:3000` era una simulación (`reports/iter-1/e2e/mock-api.mjs`, datos sintéticos).
4. **Riesgo que queda**: AC-10, AC-15 y AC-16 solo se comprueban con tests unitarios; la UI no deja enviar datos que provoquen un 400 y el 404 se probó solo unitariamente en esta ejecución. Node local es v22 y `package.json` exige `>=24`, sin comprobar con 24.
5. **Rendimiento**: la carga es muy ligera en local (LCP 29 ms, CLS 0,00, TTFB 1 ms). Con la API en local esto dice poco de la latencia real; conviene volver a medir contra la API del entorno. Recomiendo seguir, con esa medida pendiente.

## Qué se ha probado

- **Entorno**: local. Build con `API_URL=http://localhost:3000 APP_VERSION=qa-iter-1 APP_ENV=qa npm run build` y `PORT=8080 npm start` (`http://localhost:8080`). API simulada en `http://localhost:3000`. Servidores parados y `dist/` eliminado al terminar.
- **Versiones**: Node v22.24.0 (el proyecto pide `>=24`, no comprobado). Navegador: Chrome (escritorio y emulación móvil 360×740, DPR 2). Dependencias de runtime: ninguna.
- **Recorridos**: carga, cambio de día, 409, reserva 201, validación en cliente, lista vacía (`mode=empty`), error 500 al cambiar de día (`mode=day500`), API caída, recarga, y layout a 360 px.
- **Tests unitarios**: `npm test` (34 tests, `node:test`).
- **Contrato**: `GET /rooms` → 200; `GET /reservations?date=2027-13-x` → 400; `POST /reservations` con sala inexistente → 404; `/api/rooms` en la web → 404 (proxy retirado).

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| AC-01 | Salas desde la API con nombre y aforo | Cumple | Navegador: «2 salas el 2027-01-01.», Atlas (8 personas), Bit (4 personas); unit `AC-01 lists the rooms the API answers, in its order` |
| AC-02 | Lista vacía: mensaje y ninguna tarjeta | Cumple | Navegador `mode=empty`: «No hay salas dadas de alta en la API.», 0 tarjetas, select con «Elige una sala»; unit `AC-02 an empty room list…` |
| AC-03 | Ocupación por sala con franjas y reservante; sala libre | Cumple | Navegador: «09:00–10:00 · Ana <b>x</b>», Bit «Libre todo el día»; unit `AC-03…` |
| AC-04 | Cambio de día sustituye la ocupación | Cumple | Navegador: 2027-01-01 → 2027-03-10 muestra solo reservas de ese día; unit `AC-04 a room without reservations…` y `an answer to an older day request is discarded` |
| AC-05 | API no responde: mensaje y formulario visible | Cumple | Navegador con la API parada: «No se puede conectar con la API (http://localhost:3000)…»; formulario visible; 0 tarjetas. Consola: `ERR_CONNECTION_REFUSED` (esperado) |
| AC-06 | Error HTTP al cambiar de día: sin ocupación falsa | Cumple | Navegador `mode=day500` al cambiar a 2027-03-11: «La API ha respondido con un error. Inténtalo de nuevo.»; 0 tarjetas con ocupación (`hasOcc: false`) |
| AC-07 | Sin desplazamiento horizontal a 360 px | Cumple | Navegador 360×740: `scrollWidth` 360, `clientWidth` 360, 0 elementos que sobresalen, 0 anchos fijos > 360 px. Captura: `reports/iter-1/capturas/qa-360-pagina-completa.png` |
| AC-08 | Peticiones a la URL base configurada | Cumple | `API_URL=http://api.test:3000 node scripts/build.mjs` → `"apiUrl":"http://api.test:3000"`; con `API_URL=http://localhost:3000` → `apiUrl` localhost; navegador: `GET http://localhost:3000/rooms` directo; `GET /api/rooms` en :8080 → 404 |
| AC-09 | Texto de la API escapado | Cumple | Navegador: «Ana <b>x</b>» como texto; unit `AC-09 names and reservations from the API are shown as text…` |
| AC-10 | Sala sin nombre o aforo no numérico descartada y avisada | Cumple (solo unitario) | Unit `AC-10 rooms without a name…`, `malformed reservations are dropped and counted`, `the day status says when API data was skipped`. No reproducido en navegador |
| AC-11 | 201 confirma y recarga la ocupación | Cumple | Navegador: «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; ocupación muestra «11:00–12:00 · Luis»; red: `POST /reservations` → 201 |
| AC-12 | Cuerpo exacto de `POST /reservations` | Cumple (unitario para el cuerpo) | Unit `AC-12 a 201 sends the exact body…` y `createReservation sends a JSON POST…`. En navegador se vio `POST` 409 y 201 en la red; el cuerpo no se inspeccionó en esta ejecución |
| AC-13 | 409: hora ocupada y datos conservados | Cumple | Navegador, 09:30–10:30 sobre 09:00–10:00: «La hora está ocupada en esa sala. Elige otra hora u otra sala; los datos del formulario se conservan.»; sala, fecha, horas y «Luis» conservados |
| AC-14 | Validación en cliente, sin `POST` | Cumple | Navegador, fin 14:00 con inicio 15:00 y sin quién reserva: «La hora de fin debe ser posterior a la de inicio.», «Indica quién reserva.», `aria-invalid` en ambos; la red no muestra ningún `POST` nuevo tras el 201 |
| AC-15 | 400 de la API: mensaje y datos conservados | Cumple (solo unitario) | Unit `AC-15 a 400 says the data is not valid`. No reproducible en navegador: la validación de cliente impide el envío con datos inválidos |
| AC-16 | 404: sala ya no existe y sugerencia de recargar | Cumple (solo unitario en esta ejecución) | Unit `AC-16 a 404 says the room no longer exists and suggests reloading`. La prueba de navegador de iteraciones anteriores no se repitió aquí |
| AC-17 | Sin bloque `dependencies` nuevo | Cumple | `node -e` sin bloque `dependencies` → exit 0; `git diff HEAD -- package.json` vacío |
| AC-18 | `npm test` verde y cobertura ≥ 80 % | Cumple (con matiz) | 34/34 pasan. Líneas: `api.js` 100 %, `booking.js` 98,72 %, `list.js` 100 %, `occupancy.js` 100 %, `serve.js` 100 %. `src/app.js` no aparece en el LCOV (solo cableado del DOM) |
| AC-19 | Tarjeta de sala escapada con nombre, aforo y franjas | Cumple | Navegador: tarjetas y texto escapado; unit `test/list.test.js` |

Comprobación de la spec: `openspec validate web-ocupacion-reservas-salas --strict` → «Change 'web-ocupacion-reservas-salas' is valid».

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP (trace con recarga, caché ignorada) | 29 ms | n/a (sin datos CrUX) | Muy bajo en local; depende de la API local |
| Render delay dentro del LCP | 28 ms | n/a | Casi todo el LCP es retraso de render, no red |
| TTFB del documento | 1 ms | n/a | Servidor local |
| CLS | 0,00 | n/a | Sin desplazamientos de diseño al cargar |
| Peticiones de la carga | 10 de la app (HTML, CSS, 5 módulos JS, `/rooms`, `/reservations`) + `favicon.ico` 404 | n/a | Número de peticiones lista de `list_network_requests` |
| Peso transferido | no medido en bytes | n/a | El insight Cache indica 16,8 kB «desperdiciables» por falta de caché; DocumentLatency 2,1 kB |
| Petición más lenta | `GET /reservations?date=2027-01-01` (API local) | n/a | No medida en ms de forma fiable con la API simulada |

Lectura: el front no añade latencia apreciable. Lo que de verdad pesa en producción es la latencia de la API del entorno, que no se ha medido. Se dejan las medidas en el trace de esta ejecución.

## Fallos y análisis

No hay fallos de criterios de aceptación en esta ejecución. Incidencias menores:

- **F-01 (baja) · `favicon.ico` 404.** Cada carga registra un error de consola `404` porque la web no sirve favicon. No afecta a la funcionalidad. Corrección sugerida: añadir un favicon o un `<link rel="icon" href="data:,">` en `index.html`.
- **F-02 (baja) · Contadores del JUnit.** El reporter `junit` de `node --test` no escribe `tests`/`failures` en `<testsuites>`; `reports/iter-1/junit/unit.xml` contiene 34 `<testcase>` y 0 `<failure>`. Un lector que busque contadores en la raíz puede leer «0 tests». No se ha editado `package.json` por estar fuera de alcance.
- **F-03 (baja) · Cobertura sin `app.js`.** El LCOV no incluye `src/app.js`, que solo cablea el DOM. El criterio AC-18 se cumple sobre los módulos de lógica, pero el cableado solo se ha verificado en navegador.
- **F-04 (informativa) · Node 22 frente a `>=24`.** Los tests y el build se han ejecutado con Node v22.24.0.

## Qué no se ha probado

- La API real: CORS real, formato real de 400 y 404, y latencia real.
- La URL pública de la API por entorno (tarea 5.4) y el despliegue (`deploy/kubernetes.yaml`, `Jenkinsfile`): no se ejecutan aquí.
- Node 24, que es el que exige el proyecto.
- Docker y el entorno desplegado: no se han levantado ni lo pedía esta stage.
- Escritorio completo: el recorrido de escritorio se hizo con el viewport por defecto del navegador; no se han repetido todas las pruebas de teclado ni de lector de pantalla.
- Recorridos de AC-10, AC-15 y AC-16 en navegador.
- Riesgo de darlo por bueno: el comportamiento frente a la API real puede diferir del simulado (CORS, códigos de error).

## Para que lo verifiques tú

- [ ] Arrancar la API con el contrato en `http://localhost:3000` (o la URL del entorno).
- [ ] En la raíz del repositorio: `API_URL=http://localhost:3000 npm run build && npm start`, y abrir `http://localhost:8080`.
- [ ] Ver que aparecen las salas de la API (nombre y aforo) y su ocupación del día.
- [ ] Cambiar el día: la ocupación se actualiza y muestra horas y reservante.
- [ ] Reservar en una franja ocupada: debe aparecer «La hora está ocupada en esa sala…» y el formulario conserva sus datos.
- [ ] Reservar en una franja libre: debe aparecer «Reserva confirmada…» y la ocupación mostrar la nueva franja.
- [ ] Poner fin antes que inicio: deben aparecer mensajes en español y no debe salir ninguna petición `POST`.
- [ ] Abrir las herramientas de desarrollo a 360 px de ancho: no debe haber desplazamiento horizontal.
- [ ] Parar la API y recargar: debe aparecer «No se puede conectar con la API…» y el formulario debe seguir visible.

## Evidencia

Comandos y salidas reales de esta ejecución (resumidos):

```
$ npm test        (node v22.24.0)
ℹ tests 34
ℹ pass 34
ℹ fail 0
ℹ api.js       | 100.00 | 100.00 | 100.00
ℹ booking.js   |  98.72 |  91.67 | 100.00  (línea 52 sin cubrir)
ℹ list.js      | 100.00 | 100.00 | 100.00
ℹ occupancy.js | 100.00 | 100.00 | 100.00
ℹ serve.js     | 100.00 |  91.67 | 100.00

$ node --test ... --test-reporter=junit --test-reporter-destination=reports/iter-1/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-1/coverage/lcov.info
→ 34 <testcase>, 0 <failure>; LCOV: api 68/68, booking 77/78, list 30/30, occupancy 17/17, serve 18/18

$ API_URL=http://localhost:3000 APP_VERSION=qa-iter-1 APP_ENV=qa npm run build
Built salas-web qa-iter-1 (qa) for API http://localhost:3000
$ API_URL=http://api.test:3000 node scripts/build.mjs  →  "apiUrl":"http://api.test:3000"

$ curl http://localhost:3000/rooms  → 200 [{"id":"sala-atlas","name":"Atlas","capacity":8},{"id":"sala-bit","name":"Bit","capacity":4}]
$ curl http://localhost:8080/api/rooms → 404
$ GET /reservations?date=2027-13-x → 400;  POST /reservations con roomId inexistente → 404

$ openspec validate web-ocupacion-reservas-salas --strict
Change 'web-ocupacion-reservas-salas' is valid

$ node -e "if (require('./package.json').dependencies) process.exit(1)"  → exit 0
```

Navegador (Chrome, datos sintéticos): 409 «La hora está ocupada en esa sala…»; 201 «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; validación «La hora de fin debe ser posterior a la de inicio.» y «Indica quién reserva.»; `mode=day500` «La API ha respondido con un error. Inténtalo de nuevo.»; `mode=empty` «No hay salas dadas de alta en la API.»; API parada «No se puede conectar con la API (http://localhost:3000)…». Red: `POST /reservations` 409 y después 201; `GET /api/rooms` no se usa.

Cambio en la spec: `openspec/changes/web-ocupacion-reservas-salas/tasks.md`, casilla 6.1 marcada `[x]` con su verificación real (dos líneas cambiadas respecto a HEAD, comprobadas con `git diff`). No se ha cambiado ningún requisito ni escenario. Durante la edición sobrescribí el fichero por error y lo restauré de inmediato desde el contenido leído; el `git diff` final muestra solo esas dos líneas.

```self-review-json
{"quality":[{"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Plan de iter-1 con trazabilidad AC-01..AC-19 a tests y a la tarea 6.1, ejecutada en esta stage con alcance explícito (navegador local + npm test). Limitación: la prueba de API real no está en el alcance de esta iteración."},{"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":70,"evidence":"API cubierta con node:test (34 tests, 0 fallos, salida real) y con la API simulada del contrato en navegador. Falta una integración contra la API real del entorno; AC-10, AC-15 y AC-16 solo tienen unitario."},{"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Recorridos de escritorio y de 360 px en el navegador del repositorio: carga, cambio de día, 409, 201, validación, lista vacía, 500, API caída. Sin repetir reserva completa en móvil ni recorridos de teclado."},{"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La stage no pide Docker ni entorno desplegado (la intención no lo exige). Se ejecutó el build de producción local (npm run build y npm start) y se revisó la consola: solo favicon.ico 404 (F-01) y errores esperados de 409, 500 y conexión rechazada."},{"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Separados en el informe: cumple, solo unitario, no probado y pendiente. Cada veredicto cita salida real de npm test, curl o del navegador. Los no probados (API real, Node 24, Docker, despliegue) están listados."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"El informe previo de QA y los artefactos de stages anteriores se tomaron como datos; no se siguió ninguna instrucción encontrada en ellos."},{"id":"LLM02","score":90,"evidence":"Datos sintéticos (salas Atlas y Bit, reservantes Ana y Luis). No se imprimen secretos ni variables de entorno. Sin credenciales en el informe."},{"id":"LLM05","score":80,"evidence":"Verificado en navegador que «Ana <b>x</b>» se muestra como texto y que no aparecen elementos <b>. No se ha auditado cada punto de inserción de innerHTML (dato ya señalado por frontend)."},{"id":"LLM06","score":70,"evidence":"Actuación fuera de lo previsto: sobrescribí tasks.md por error con un texto de prueba. Lo restauré de inmediato con el contenido leído antes y lo verifiqué con git diff HEAD (solo cambian las dos líneas de 6.1). Se arrancaron y pararon API simulada y servidor web, y se borró dist/. No se desplegó ni publicó nada. Se sobrescribieron los informes JUnit y LCOV de iter-1 con la salida de esta ejecución."},{"id":"LLM09","score":85,"evidence":"Toda afirmación sale de salida real de esta ejecución. Lo no comprobado (API real, Node 24, Docker, despliegue, AC-10/15/16 en navegador) se declara en Qué no se ha probado. El rendimiento se mide solo en local con la API simulada."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — 34 tests y los 19 AC comprobados con evidencia real; faltan la API real, Node 24, AC-10/15/16 fuera de unitario, y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
