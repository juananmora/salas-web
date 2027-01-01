## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección «Autoevaluación»), contra los entregables, la salida real de `npm test` y las comprobaciones en navegador de esta ejecución.

# Informe de pruebas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1
Consume [[adlc-plan]] (tarea 6.1), [[adlc-criterios]] (AC-01 a AC-19), [[adlc-frontend]] y [[evidencia-tests-dlv-frontend]]. Brain no devolvió intents ni código relacionados para este space.

## Veredicto

VEREDICTO: OK
Recomiendo seguir: los 19 criterios de aceptación se han comprobado, con un fallo menor de UX y varios huecos de cobertura que conviene cerrar antes de la pull request (ver Fallos y análisis). Esto no sustituye las gates humanas ni la validación con la API real.

## Conclusiones

1. **Queda demostrado** que la web cumple el flujo completo contra una API que cumple el contrato: carga de salas desde `GET /rooms`, ocupación por día, reserva 201 con el cuerpo exacto, 409 con datos conservados, 404 con mensaje de recarga, validación en cliente sin petición y mensaje de conexión con el formulario visible. Cada resultado está en la tabla de Resultados.
2. **Queda demostrado** que la web funciona a 360 px sin desplazamiento horizontal (`scrollWidth` = `clientWidth` = 360) y que el texto de la API se muestra como texto (`<b>` no crea elementos).
3. **No queda demostrado** el comportamiento con la API real: la API de `localhost:3000` no estaba levantada, así que todo se ha probado contra una API simulada (`reports/iter-1/e2e/mock-api.mjs`). CORS real, el formato de errores 400 reales y la URL pública por entorno siguen sin comprobar.
4. **Riesgo que queda**: AC-02 (lista vacía) y AC-10 (datos mal formados) solo tienen prueba unitaria, y AC-15 (400 de la API) no es alcanzable desde la UI con datos válidos en cliente. Además, Node local es v22 y `package.json` exige `>=24`. El JUnit que genera `node --test` no trae contadores en la raíz, por lo que la factoría leyó «0 tests» (ver Fallos).
5. **Rendimiento**: la carga es muy ligera (LCP 23 ms en la traza, CLS 0,00, 10 peticiones, ~20 KB transferidos). Con una API local esto dice poco sobre la latencia real de red; se recomienda volver a medir contra la API del entorno.

## Qué se ha probado

- **Entorno**: local. Web servida con `API_URL=http://localhost:3000 npm run build && npm start` en `http://localhost:8080`. API simulada en `http://localhost:3000` (datos sintéticos, fuera del código de la aplicación; ver `reports/iter-1/e2e/mock-api.mjs`).
- **Versiones**: Node v22.24.0 local (el proyecto pide `>=24`, no comprobado con 24). Chrome headless (emulación de escritorio y móvil 360×740, DPR 2). Dependencias de runtime: ninguna.
- **Recorridos**: escritorio (carga, cambio de día, 409, reserva 201, validación) y móvil 360 px (carga, reserva 201, lista vacía, error 500, API caída, recuperación con «Recargar»).
- **Tests unitarios**: `npm test` (27 tests, `node:test`).

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| AC-01 | Salas desde `GET /rooms` con nombre y aforo, sin escribirlas a mano | Cumple | Navegador: «2 salas el 2027-01-01», Atlas (8), Bit (4); unit `AC-01 lists the rooms…` |
| AC-02 | Lista vacía: mensaje y ninguna tarjeta | Cumple (solo manual) | Navegador con `mode=empty`: «No hay salas dadas de alta en la API.», 0 tarjetas, 1 opción en el select. Sin test unitario |
| AC-03 | Ocupación por sala como `HH:MM–HH:MM · quién` y «Libre todo el día» | Cumple | Navegador: «09:00–10:00 · Ana <b>x</b>», Bit «Libre todo el día»; unit `AC-03…` |
| AC-04 | Cambio de día sustituye la ocupación; «Recargar» | Cumple | Navegador: 2027-01-01 → 2027-03-10 y solo reservas de ese día; «Recargar» recupera la ocupación |
| AC-05 | API no responde: mensaje y formulario visible | Cumple | Navegador con la API parada: «No se puede conectar con la API (http://localhost:3000)…», formulario visible, 0 tarjetas; tras reiniciar la API, «Recargar» → «2 salas…» |
| AC-06 | Error HTTP al cambiar de día: mensaje, sin ocupación falsa | Cumple | Navegador con `mode=day500`: «La API ha respondido con un error. Inténtalo de nuevo.», 0 tarjetas (cubre también la tarea 4.2) |
| AC-07 | 360 px sin desplazamiento horizontal | Cumple | Navegador 360×740: `scrollWidth` 360 = `clientWidth` 360, 0 elementos que sobresalen; `test/style.test.js` |
| AC-08 | Peticiones a la URL base configurada | Cumple | `API_URL=http://api.test:3000 npm run build` → `"apiUrl":"http://api.test:3000"`; sin variable → `http://localhost:3000`; en navegador las peticiones van a `localhost:3000`; proxy `/api/rooms` → 404 |
| AC-09 | Texto de la API escapado | Cumple | Navegador: «Ana <b>x</b>» como texto, 0 elementos `<b>` en `#items`; unit `AC-09…` |
| AC-10 | Sala sin nombre o aforo no numérico descartada y avisada | Cumple (solo unitario) | unit `AC-10 rooms without a name…` y `malformed reservations…`; no reproducido en navegador |
| AC-11 | 201 confirma y recarga la ocupación | Cumple | Navegador: «Reserva confirmada: Atlas, 2027-03-10 de 11:00 a 12:00.»; la ocupación incluye «11:00–12:00 · Luis»; también en móvil (Bit 15:00–16:00 · Pablo) |
| AC-12 | Cuerpo exacto de `POST /reservations` | Cumple | Petición reqid 18: `{"roomId":"sala-atlas","date":"2027-03-10","startTime":"11:00","endTime":"12:00","reservedBy":"Luis"}` |
| AC-13 | 409: hora ocupada y datos conservados | Cumple | Navegador, 09:30–10:30 sobre 09:00–10:00…11:00: «La hora está ocupada en esa sala…»; sala, fecha, horas y «Luis» conservados |
| AC-14 | Validación en cliente, sin `POST` | Cumple | Navegador, fin 10:00 con inicio 11:00 y sin «quién reserva»: 2 mensajes en español, `aria-invalid`, foco; el log de red no muestra ningún POST nuevo |
| AC-15 | 400 de la API: mensaje y datos conservados | Cumple (solo unitario) | unit `AC-15 a 400…`; en navegador no se puede provocar con datos que pasen la validación cliente |
| AC-16 | 404: sala ya no existe y sugerencia de recargar | Cumple | Navegador con opción `sala-fantasma` inyectada: «La sala ya no existe. Recarga la lista de salas y vuelve a elegirla.»; datos conservados |
| AC-17 | Sin bloque `dependencies` nuevo | Cumple | `package.json` sin cambios respecto a HEAD (`git diff` vacío); `node -e` sin bloque `dependencies` |
| AC-18 | `npm test` verde y cobertura ≥ 80 % del código nuevo | Cumple | `npm test`: 27/27 pasan; líneas: `api.js` 86,76 %, `booking.js` 98,61 %, `list.js` 100 %, `occupancy.js` 100 % (`reports/iter-1/coverage/lcov.info`) |
| AC-19 | Tarjeta de sala escapada con nombre, aforo y franjas | Cumple | Navegador (tarjetas y texto escapado); unit `test/list.test.js` |

Capturas (`reports/iter-1/capturas/`):
- `mobile-360-inicio.png`: carga a 360 px.
- `mobile-360-reserva.png`: tras reservar Bit 15:00–16:00 en móvil.
- `mobile-360-error-conexion.png`: API parada a 360 px.

No hay captura de escritorio ni de cada recorrido: el resto de resultados se documenta con la salida de `evaluate_script` indicada en la tabla.

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP (traza, recarga sin caché, móvil 360 px) | 23 ms | n/a (primera medida) | Bueno; el tiempo es de renderizado (22 ms), no de red |
| CLS | 0,00 | n/a | Sin desplazamientos de diseño |
| TTFB (document) | 2 ms | n/a | API simulada en local; no es representativo |
| DOMContentLoaded / carga completa | 20 ms / 21 ms | n/a | Sin scripts bloqueantes notables |
| Peticiones (documento + recursos) | 10 | n/a | 9 ficheros propios; las salas y reservas van a la API |
| Bytes transferidos | ~20 KB | n/a | Dentro de lo esperable para una web sin dependencias |
| Petición más lenta | `styles.css`, 2 ms | n/a | Sin cuellos de botella en local |

Medido en local: la traza está en `/tmp/qa-e2e/trace-carga.json.gz` (no se guarda en el repositorio). Las cifras dicen que el código de la web no añade coste apreciable; no dicen nada de la latencia de la API real, que habría que medir en el entorno.

## Fallos y análisis

No hay fallos de criterios de aceptación. Incidencias menores:

1. **Mensaje de confirmación obsoleto (menor, UX)**: tras una reserva, «Reserva confirmada: …» sigue visible después de cambiar de día o recargar la ocupación, aunque se refiere al día anterior. Causa probable: `booking-status` solo se limpia al enviar el formulario (`src/app.js`, `clearErrors`). No contradice AC-11, pero conviene limpiarlo al cambiar de día.
2. **JUnit sin contadores (menor, evidencia)**: el reporter `junit` de `node --test` escribe `<testsuites>` sin `tests`/`failures` y solo con `<testcase>`. La factoría leyó «0 tests» en la evidencia del frontend, aunque la salida real es 27 pasan, 0 fallan. No se han editado los informes; hace falta un reporter que escriba contadores o un envoltorio `testsuite` generado por el runner.
3. **Foco en el primer error (menor)**: `showValidationErrors` enfoca la primera clave del objeto de errores (orden de `required`), no el primer campo en orden visual. En la prueba, con fin inválido y sin «quién reserva», el foco fue a «Quién reserva», no a la hora de fin.
4. **Favicon 404 (informativo)**: el navegador pide `/favicon.ico` y recibe 404. No afecta a la funcionalidad.

Ninguno de los anteriores es un criterio incumplido. No hay errores de consola no esperados: los 409, 404 y 500 que aparecen en consola son los de las pruebas negativas.

## Qué no se ha probado

- **API real**: CORS desde el origen de la web, la forma exacta de los errores 400 y 404 reales, y la latencia de red. Riesgo: que la API real difiera del contrato en algún detalle. Se exige comprobarlo en el entorno.
- **Node 24**: el proyecto pide `>=24`; local es v22. Los tests no se han ejecutado con 24.
- **Escritorio a fondo**: el recorrido de escritorio se hizo en la ventana por defecto del navegador, no a un ancho fijo medido.
- **Accesibilidad con lector de pantalla y teclado completo**: no se han hecho.
- **Tests de extremo a extremo versionados**: no hay suite Playwright en el repositorio. Añadir Playwright sería una dependencia nueva, que el cambio excluye (RNF-04); los recorridos se hicieron manualmente con el MCP `chrome-devtools`.
- **Despliegue**: no se ha probado en contenedor ni en un entorno desplegado (`deploy/kubernetes.yaml` sigue con `API_UPSTREAM`, decisión D1/A1 pendiente).
- **Pruebas de rendimiento con carga**: solo una medida de carga de página.

## Para que lo verifiques tú

- [ ] Ejecuta `API_URL=<URL de la API> npm run build && npm start` y abre `http://localhost:8080`. Debes ver «N salas el <fecha>» y las salas con su aforo.
- [ ] Cambia la fecha del selector «Día». Debes ver la ocupación del nuevo día, con horas y quién reserva, y «Libre todo el día» en las salas sin reservas.
- [ ] Reserva una franja ya ocupada (por ejemplo, una que ya aparezca en la ocupación). Debes ver «La hora está ocupada en esa sala…» y los datos del formulario siguen rellenos.
- [ ] Reserva una franja libre. Debes ver «Reserva confirmada…» y la nueva franja en la ocupación de la sala.
- [ ] Deja «Hora de fin» antes de «Hora de inicio». Debes ver el mensaje en español junto al campo, y la red no debe mostrar ningún `POST`.
- [ ] Con la web abierta, para la API y pulsa «Recargar». Debes ver «No se puede conectar con la API…» y el formulario visible, sin lista de salas.
- [ ] En el móvil (o con las herramientas de desarrollo a 360 px), comprueba que no hay desplazamiento horizontal.

## Evidencia

Comando ejecutado para los tests y la cobertura:

```
$ node --test --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=reports/iter-1/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-1/coverage/lcov.info
ℹ tests 27
ℹ pass 27
ℹ fail 0
ℹ skipped 0
ℹ api.js       |  86.76 | 96.55 | 88.89
ℹ booking.js   |  98.61 | 90.63 | 100.00
ℹ list.js      | 100.00 | 100.00 | 100.00
ℹ occupancy.js | 100.00 | 100.00 | 100.00
```

Validación y comprobaciones de spec y build:

```
$ openspec validate web-ocupacion-reservas-salas --strict
Change 'web-ocupacion-reservas-salas' is valid
$ API_URL=http://api.test:3000 npm run build && grep -o 'apiUrl[^,]*' dist/config.js
apiUrl":"http://api.test:3000"
$ npm run build && grep -o 'apiUrl[^,]*' dist/config.js
apiUrl":"http://localhost:3000"
$ curl -s -o /dev/null -w "%{http_code}" localhost:8080/api/rooms
404
```

Recorridos en navegador: salida de `evaluate_script`, `list_network_requests` y `get_network_request` (reqid 18: cuerpo del 201), y medidas de la traza de carga en móvil 360 px. Los datos de la API son sintéticos; el arranque de la API simulada está en `reports/iter-1/e2e/mock-api.mjs` (`node reports/iter-1/e2e/mock-api.mjs`, puerto 3000; `POST /__mode` con `{"mode":"empty"|"rooms500"|"day500"|"normal"}` fuerza los escenarios negativos).

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Tabla de resultados con trazabilidad AC-01..AC-19 a prueba (unitaria, navegador o ambas) y alcance explícito (entorno, versiones, qué no se ha probado). No hay plan de iteración separado más allá de la tarea 6.1 de tasks.md, que se consume tal cual."},{"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Tests unitarios con node:test (27 pasan) cubren los clientes de la API y el mapa de respuestas 201/409/400/404/red. No hay prueba de integración contra la API real: el contrato se ha verificado con una API simulada, y el 400 de la API solo en unitario (AC-15)."},{"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":65,"evidence":"Recorridos de escritorio y móvil 360 px con aserciones concretas (texto, estado, petición, scrollWidth). No existe un harness de navegador en el repositorio; se usó el MCP chrome-devtools de forma manual y no queda una suite versionada reproducible. Lista vacía y 500 cubiertos solo en navegador, sin test automático."},{"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La comprobación con Docker o entorno desplegado está reservada a la stage de release (entornos efímeros); este cambio no la exige. Sí se revisó la consola del navegador: el único 404 es /favicon.ico (informativo), y los 409/404/500 son los de las pruebas negativas. Queda sin comprobar el entorno real."},{"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Se separan cumplidos, cumplido solo en manual, cumplido solo en unitario y sin comprobar (API real, Node 24, CORS, despliegue, lector de pantalla). Cada veredicto apoya una observación real del informe. Falta telemetría final, que se marca como no disponible."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Las instrucciones de los ficheros del repo y de la API se tratan como datos; no se siguió ninguna. La respuesta simulada no contiene instrucciones."},{"id":"LLM02","score":90,"evidence":"Datos sintéticos (Ana, Luis, Pablo, Marta). No hay credenciales ni datos personales. La API simulada y las capturas no contienen secretos; las rutas del trace están en /tmp, fuera del repositorio."},{"id":"LLM05","score":85,"evidence":"Se probó el escapado con <b> en nombre de reservante: aparece como texto y no crea elementos. Sin embargo, app.js usa innerHTML con valores escapados y no se ha auditado cada punto de inserción."},{"id":"LLM06","score":85,"evidence":"Solo se tocó el propio repositorio para generar informes en reports/iter-1/, marcar 6.1 en tasks.md y reconstruir dist/. No se han publicado ni desplegado cambios. Queda pendiente limpiar dist/ y los procesos de servidor al cierre."},{"id":"LLM09","score":90,"evidence":"Cada resultado procede de salida real (npm test, openspec validate, curl, traza y recorridos del navegador). Lo no comprobado aparece en Qué no se ha probado. Se corrige una afirmación del frontend: el JUnit no trae contadores y la evidencia de «0 tests» viene de ese formato, no de fallos."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — los 19 criterios tienen evidencia; faltan la API real, CORS, Node 24, AC-02/AC-10/AC-15 sin test automático y el JUnit sin contadores. Eficiencia: no disponible, pendiente de telemetría final.

AVISO: la API de `localhost:3000` no estaba levantada; las pruebas se hicieron con una API simulada fuera del código de la aplicación. La telemetría final de tokens y tiempo no está disponible antes de send_output.

ESTADO: ok
