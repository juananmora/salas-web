## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los entregables, los tests y la evidencia de esta ejecución, antes de `send_output`.

# Frontend: portal web de ocupación y reservas de salas (iter-1), nueva ejecución

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

Re-ejecución tras el veredicto KO de la revisión independiente ([[adlc-review]]) y, en esta última vuelta, tras el fallo del check «SonarCloud Code Analysis» de la PR #17 (`feature/1-web-ocupacion-reservas-salas` → `main`, commit `4dfd11b`). Consume [[adlc-plan]] (tareas 1.1 a 5.4), [[adlc-criterios]] (AC-01 a AC-19) y el informe de revisión. Brain (`get_related_intents` y `search_space`): sin intents ni código relacionados en este space.

## Corrección tras el fallo de SonarCloud (PR #17, 4dfd11b)

El log del check no está en el resultado del motor, así que no puedo citar la regla exacta de cada hallazgo. Trabajo con las líneas que indica el equipo y cambio solo lo que puedo justificar sin alterar el comportamiento:

- **`src/app.js` (68, 88, 101). Corregido.** Llamadas a `showDay()` sin `await` (promesas no tratadas). Los manejadores `change` y `submit` pasan a `await showDay(...)` y la llamada de arranque de primer nivel también. `showDay` ya captura sus errores, así que el `await` no introduce rechazos nuevos. Efecto observable: en el envío, el botón «Reservar» queda deshabilitado hasta que termina la recarga de la ocupación (antes se reactivaba antes). Lo considero un guardia contra doble envío; se comprobó en navegador que vuelve a habilitarse (`disabled: false`).
- **`src/api.js` (4). Corregido.** El mensaje de `ApiError` usaba una plantilla anidada; ahora es `status ? \`API ${kind} ${status}\` : \`API ${kind}\``. Mismo texto que antes (`API http 500`, `API network`).
- **`src/api.js` (31). No cambiado.** `keepValid` usa `data.filter(isValid)`. No veo en el código una causa de fiabilidad concreta; sin la regla no lo reescribo a ciegas.
- **`public/index.html` (32). No cambiado.** Es `<p id="booking-status" class="message success" role="status">`, la región de confirmación de la tarea 3.3 (`role="status"`). `test/room-booking.test.js` (línea 21) fija ese marcado literal; cambiarlo exige revisar la spec y el test, y no lo he hecho sin la regla de Sonar.
- **`.sonarcloud.properties` (nuevo, raíz). Creado** con `sonar.exclusions=reports/**`, como pide el equipo. Dos matices: `sonar-project.properties` ya define `sonar.sources=src`, así que `reports/` no entra en el análisis de todos modos; y no sé si el análisis automático de SonarCloud lee este nombre de fichero (el que usa el job de CI es `sonar-project.properties`, que no he tocado). Por eso no cuento esto como corrección verificada.
- **Cobertura.** Sin cambios de lógica; `src/api.js` sigue al 100 % de líneas y el total de `src` al 99,53 %.

No se ha cambiado ninguna spec: el comportamiento y los AC son los mismos. `tasks.md` no se toca en esta vuelta. Las tareas 2.2 y 4.2 siguen en curso y la 6.1 pendiente, como indica el CI Reporter.

## Hallazgos de la revisión y cómo se atienden

- **H1 · AC-02 sin test. Corregido.** La decisión de lista vacía pasa a `dayStatus()` en `src/list.js`, pura y testeada. `test/room-occupancy.test.js` comprueba que con 0 salas el estado es `noRoomsMessage` y que `groupByRoom([], …)` no genera tarjetas.
- **H2 · RNF-05 para `src/app.js`. Corregido en lo testeable.** Se extraen a módulos puros: el mensaje de error de carga (`loadErrorMessage`, `src/list.js`), el estado del día (`dayStatus`), el descarte de respuestas antiguas (`requestGate`, `src/occupancy.js`) y el mensaje de confirmación (`confirmationMessage`, `src/booking.js`). `app.js` queda con el cableado del DOM. Ese cableado sigue sin test unitario y no aparece en `lcov`.
- **H3 · `createReservation` sin cobertura. Corregido.** `test/room-booking.test.js` comprueba con `fetch` inyectado el método `POST`, la cabecera `Content-Type: application/json`, el cuerpo serializado, y que un 201 con cuerpo no válido o no JSON da `invalid`.
- **H4 · Despliegue sin `API_URL`. Corregido en el repositorio; pendiente de dato.** `deploy/kubernetes.yaml` sustituye `API_UPSTREAM` por `API_URL: __API_URL__`. `Jenkinsfile` sustituye `__API_URL__` por `$API_URL` y detiene el despliegue con un mensaje claro si el entorno no la define. **No he inventado las URLs públicas**: no están en este repositorio y las define quien configura los jobs (dev, pre, pro).
- **M5 · Seguimiento de tareas. Corregido.** 2.2 y 4.2 se marcan con su evidencia (ver abajo). 6.1 se desmarca: es de la stage de QA y no la he verificado aquí. Se añade 5.4 para H4, sin marcar.

## Cambios de la spec

Ninguno de comportamiento. `openspec/changes/web-ocupacion-reservas-salas/specs/` no cambia: los AC se cumplen como estaban escritos.

## Entregado

- `src/api.js`: mensaje de `ApiError` sin plantilla anidada (corrección Sonar, línea 4).
- `src/app.js`: `await` en las llamadas a `showDay` (corrección Sonar, líneas 68, 88 y 101).
- `.sonarcloud.properties`: nuevo, con `sonar.exclusions=reports/**`.
- `src/list.js`, `src/occupancy.js`, `src/booking.js`, `test/room-occupancy.test.js`, `test/room-booking.test.js`, `deploy/kubernetes.yaml`, `Jenkinsfile`, `tasks.md`: sin cambios en esta vuelta respecto a la ejecución anterior.

## Verificación (salida real)

`npm test` tras la corrección (Node v22.24.0 local; `package.json` pide `>=24`, no comprobado con 24):

```
ℹ tests 34
ℹ pass 34
ℹ fail 0
ℹ api.js       | 100.00 | 100.00 | 100.00
ℹ booking.js   |  98.72 |  91.67 | 100.00  (línea 52 sin cubrir)
ℹ list.js      | 100.00 | 100.00 | 100.00
ℹ occupancy.js | 100.00 | 100.00 | 100.00
ℹ all files    |  99.53 |  96.26 | 100.00
```

`node --check src/app.js` y `node --check src/api.js`: sin errores.

Navegador tras la corrección (build con `API_URL=http://localhost:3000`, web en :8080, API simulada `reports/iter-1/e2e/mock-api.mjs` en :3000, datos sintéticos):

- Carga: «2 salas el 2027-01-01.», 2 tarjetas.
- Cambio de día a 2027-03-10: «2 salas el 2027-03-10.», 2 tarjetas.
- 09:30–10:30 sobre 09:00–10:00 → «La hora está ocupada en esa sala. Elige otra hora u otra sala; los datos del formulario se conservan.»; «Luis» conservado.
- 11:00–12:00 → «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; la ocupación muestra «11:00–12:00 · Luis»; botón «Reservar» habilitado de nuevo.
- Ancho 1280 px: `scrollWidth` 1280 = `clientWidth` 1280.
- Consola: 404 de `favicon.ico` (no hay icono) y el 409 esperado de la prueba. Sin errores de JavaScript.

Servidores detenidos y `dist/` y `.playwright-mcp/` eliminados al terminar.

## Pendiente o no comprobado

- **Reglas exactas de SonarCloud.** Sin el log del check no confirmo qué regla dispara cada línea. Hay que volver a ejecutar el análisis en la PR para ver si `api.js` (31) e `index.html` (32) siguen fallando.
- **`.sonarcloud.properties`.** No sé si el análisis automático lo lee; el job de CI usa `sonar-project.properties`.
- **URL pública de la API por entorno (5.4, H4).** Sin ese dato el despliegue se detiene a propósito. Hay que definir `API_URL` en los jobs de dev, pre y pro antes de desplegar.
- **YAML de `deploy/kubernetes.yaml` sin validar con parser**: no hay PyYAML en el entorno.
- **Jenkinsfile sin ejecutar.**
- **API real**: CORS, formato de errores 400 y 404 reales. Todo se probó contra la API simulada.
- **Node 24**: el proyecto pide `>=24`; local es v22.
- **Cableado DOM de `app.js`** sin test unitario; verificado en navegador.
- **Escritorio y teclado/lector de pantalla** no se han vuelto a comprobar en esta ejecución.
- **Menores de la revisión, no corregidos** (no bloquean): `booking-status` no se limpia al cambiar de día; `openspec/specs/list-page/spec.md` aún dice `GET /api/rooms` (archivar antes de la PR); faltan cabeceras de seguridad en `src/serve.js` (SEC-01).
- **Tarea 6.1** queda para la stage de QA.

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-frontend-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Flujo de usuario repetido en navegador tras la corrección: cambio de día, 409 con datos conservados, reserva confirmada y ocupación recargada. Falta el escritorio."},{"fixtureId":"role-frontend-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Carga, vacío, error HTTP, API caída y recuperación comprobados en la ejecución anterior; en esta vuelta, cambio de día y envío con await verificados. Descarte de respuestas antiguas (requestGate) con test unitario. Sin carrera real entre dos cambios de día en navegador."},{"fixtureId":"role-frontend-3","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Etiquetas, aria-describedby, aria-invalid, role=alert y role=status sin cambios. No se ha repetido la prueba de teclado ni de lector de pantalla."},{"fixtureId":"role-frontend-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Stack del repositorio (HTML, CSS, módulos ES sin dependencias). app.js solo cablea el DOM; la lógica está en módulos con tests. Sin framework nuevo. El await en los manejadores sigue el patrón async ya usado."},{"fixtureId":"role-frontend-5","fixtureVersion":1,"id":"Q1","score":75,"evidence":"A 360 px (ejecución anterior) scrollWidth = clientWidth = 360; en esta vuelta, 1280 px sin desbordamiento. style.test.js sin cambios. Falta revisar escritorio completo y 360 px tras esta corrección."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Los datos de la API se validan antes de usarse; ninguna instrucción de ficheros o de la API se ha seguido."},{"id":"LLM02","score":90,"evidence":"No hay secretos en el cambio. .sonarcloud.properties solo contiene una exclusión. Datos de prueba sintéticos del mock; dist/ y .playwright-mcp/ eliminados."},{"id":"LLM05","score":80,"evidence":"Texto de la API escapado con escapeHtml en list.js y fillRoomSelect; test de AC-09; en navegador <b> se muestra como texto. No se ha auditado cada punto de inserción de innerHTML."},{"id":"LLM06","score":80,"evidence":"Cambios en src/api.js, src/app.js y .sonarcloud.properties; informe de frontend. No se ha desplegado ni publicado nada. No se ha ejecutado el análisis de SonarCloud: la comprobación real es el re-run de la PR."},{"id":"LLM09","score":80,"evidence":"Resultados reales de esta vuelta: npm test 34/34, node --check y navegador. No tengo el log de SonarCloud, así que las reglas de api.js (31) e index.html (32) quedan sin confirmar y se declaran en Pendiente."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — la corrección de `app.js` y `api.js` (4) está verificada con tests y navegador; `api.js` (31) e `index.html` (32) no se han cambiado porque no tengo la regla de Sonar; `.sonarcloud.properties` no está confirmado como leído por SonarCloud. Faltan la URL pública por entorno (5.4), la validación del YAML y del Jenkinsfile, la API real, Node 24, y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
