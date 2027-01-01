## Skills ejecutadas

- `aidlc--self-review`: autoevaluación final contra los entregables y la salida real de esta ejecución (npm test, build, curl y recorridos del navegador), antes de `send_output`.

# Informe de pruebas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1
Consume [[adlc-plan]] (tarea 6.1), [[adlc-criterios]] (AC-01 a AC-19) y [[adlc-frontend]] (corrección tras SonarCloud). Brain: el artefacto de frontend indica que no hay intents ni código relacionados en este space; no lo he vuelto a consultar. `adlc-backend` no se produce en este alcance y no se ha usado.

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante con la gate: los tests unitarios pasan y el flujo completo de la web funciona contra una API simulada, pero quedan huecos (API real, Node 24, escritorio sin medir, AC-02, AC-10, AC-12, AC-15 y AC-16 solo con tests unitarios) que una persona debe mirar.

## Conclusiones

1. **Queda demostrado con evidencia:** las salas salen de la API (`GET /rooms`), la ocupación cambia con el día, el choque de horario da 409 con mensaje claro y datos conservados, la reserva válida se confirma y actualiza la ocupación, y la validación local no envía ninguna petición. La web no usa proxy: `/api/rooms` en el servidor web da 404.
2. **Queda demostrado en móvil:** a 360 px `scrollWidth` es igual a `clientWidth` (360) y ningún elemento sobrepasa el viewport.
3. **Queda demostrado en fallos:** con la API parada la página muestra «No se puede conectar con la API» y mantiene el formulario; con error 500 al cargar o al cambiar de día muestra «La API ha respondido con un error» sin pintar salas libres falsas.
4. **No queda demostrado:** la API real (solo simulada con datos sintéticos), el entorno de despliegue, Docker, Node 24 (se ha usado Node 22.24.0, aunque `package.json` exige `>=24`), escritorio medido, lector de pantalla y navegadores distintos de Chromium. Los códigos 400 y 404 de la API y la respuesta sin formato válido solo están cubiertos por tests unitarios.
5. **Riesgo que queda:** bajo, con la API real sin CORS la web no cargará (riesgo ya declarado en el plan). Recomiendo repetir los recorridos contra la API del entorno antes de desplegar.

## Qué se ha probado

- **Entorno:** workspace `f8db6503-…` (rama del intent, sin cambios de código en esta stage). Node v22.24.0 (`package.json` pide `>=24`). API simulada con `reports/iter-1/e2e/mock-api.mjs` en `http://localhost:3000`, datos sintéticos; web construida con `API_URL=http://localhost:3000` y servida en `http://localhost:8080`.
- **Versiones:** `node --test` vía `npm test`; navegador Chromium controlado con DevTools MCP.
- **Criterios:** AC-01 a AC-19 cruzados con tests unitarios (`test/*.test.js`) y con recorridos de navegador. No se ha escrito ningún test nuevo: el alcance de esta stage es verificar.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| Unitarios | 34 tests de `src/` y del servidor | Pasa: 34, 0 fallos, 0 omitidos | `reports/iter-1/junit/unit.xml` |
| Cobertura | Líneas del código nuevo ≥ 80 % (AC-18) | Pasa: `api.js` 100 %, `booking.js` 98,72 %, `list.js` 100 %, `occupancy.js` 100 %, total `src` 99,53 % | `reports/iter-1/coverage/lcov.info` |
| Build con `API_URL` | Se escribe la URL configurada (AC-08) | Pasa: `API_URL=http://api.test:3000/` → `apiUrl: "http://api.test:3000"`; sin variable → `http://localhost:3000` | salida de `dist/config.js` |
| Sin dependencias | `package.json` sin `dependencies` (AC-17) | Pasa | `node -e` sale con 0 |
| Sin proxy | `/api/rooms` en el servidor web (AC-08 / tarea 1.2) | Pasa: 404 | `curl localhost:8080/api/rooms` |
| Listado de salas | Salas desde `GET /rooms` (AC-01) | Pasa: Atlas (8 personas), Bit (4 personas) | navegador, `localhost:3000/rooms` 200 |
| Ocupación y cambio de día | Horas y reservante por sala (AC-03, AC-04) | Pasa: 2027-03-10 → «Atlas… 09:00–10:00 · Ana &lt;b&gt;x&lt;/b&gt;»; 2027-01-01 → «Libre todo el día» | navegador |
| Escapado (AC-09) | Texto de la API como texto | Pasa: el `<b>` de la API aparece como texto y no crea elementos (0 `<b>` en el DOM) | navegador |
| Reserva correcta (AC-11) | 201 confirma y recarga ocupación | Pasa: «Reserva confirmada: Bit, 2027-03-10 de 11:00 a 12:00.»; la franja aparece en Bit | navegador |
| Choque de horario (AC-13) | 409 explica que la hora está ocupada y conserva datos | Pasa: «La hora está ocupada en esa sala…»; sala, fecha, horas y reservante conservados | navegador |
| Validación local (AC-14) | Campos obligatorios y fin posterior al inicio, sin petición | Pasa: «La hora de fin debe ser posterior a la de inicio.», «Indica quién reserva.»; 0 peticiones POST | navegador |
| API caída (AC-05) | Fallo de conexión al cargar | Pasa: «No se puede conectar con la API (http://localhost:3000)…»; formulario visible; sin ocupación | navegador, `ERR_CONNECTION_REFUSED` |
| Error 500 al cargar y al cambiar de día (AC-06) | Sin ocupación falsa | Pasa: «La API ha respondido con un error. Inténtalo de nuevo.»; sin tarjetas de «Libre» | navegador, modo `day500` |
| Móvil 360 px (AC-07) | Sin desplazamiento horizontal | Pasa: `scrollWidth` 360 = `clientWidth` 360; 0 elementos fuera del viewport | navegador con emulación 360×740, captura `reports/iter-1/capturas/qa-360-pagina-completa-v2.png` |
| Respuesta mal formada (AC-10) | Sala sin nombre o reserva mal formada descartada | Solo unitario (pasa) | `test/room-occupancy.test.js` |
| Cuerpo del POST (AC-12) | Cuerpo exacto `{roomId, date, startTime, endTime, reservedBy}` | Solo unitario (pasa); no se ha inspeccionado la petición en el navegador | `test/room-booking.test.js` |
| 400 y 404 de la API (AC-15, AC-16) | Mensajes de rechazo y sala inexistente | Solo unitario (pasa); no alcanzables desde la UI sin alterar el DOM | `test/room-booking.test.js` |
| Lista vacía (AC-02) | Mensaje y ninguna tarjeta | Solo unitario (pasa); no probado en navegador | `test/list.test.js`, `test/room-occupancy.test.js` |
| Cambio de `list-page` (AC-19) | Requisito modificado | Solo unitario (pasa) | `test/list.test.js` |
| CORS | La API permite el origen de la web | Pasa: `OPTIONS /reservations` → 204 con `Access-Control-Allow-Origin: *` | `curl -i -X OPTIONS` |
| `openspec validate` | Cambio válido en formato estricto | Pasa: «Change 'web-ocupacion-reservas-salas' is valid» | salida real |

Resumen: **pasados** 34 tests unitarios y 14 comprobaciones de navegador y shell; **fallados** 0; **omitidos** 0 tests; **no disponibles**: Playwright E2E (no hay suite), API real, Docker, escritorio medido, Node 24.

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP (recarga en frío, 360 px) | 21 ms (TTFB 2 ms, retraso de renderizado 19 ms) | n/d (sin medición previa) | Muy bajo. Medido en local, sin throttling; no dice nada de una red móvil real |
| CLS | 0,00 | n/d | Sin desplazamientos de diseño al cargar |
| Peticiones al cargar | 13 en total: 8 estáticas, `/rooms` y `/reservations` (200), 2 iconos en SVG embebido, `favicon.ico` (404) | n/d | El 404 es del favicon, no de la app |
| Petición más lenta | `GET /reservations?date=2027-01-01` en localhost | n/d | No medida en milisegundos con detalle; no hay red real |
| Peso transferido | No medido | n/d | No lo afirmo |

Dónde se midió: traza de `performance_start_trace` con recarga, en `reports/iter-1/e2e/trace-360-carga.json.gz`. Concluyo que el arranque es rápido en local; no demuestra nada sobre la API real ni sobre una conexión móvil.

## Fallos y análisis

No hay fallos en los criterios probados. Incidencias menores vistas:

- **404 de `favicon.ico`:** cosmético; la web no tiene icono. Gravedad: baja.
- **Datos tras reservar:** después de una reserva confirmada, el campo «Quién reserva» conserva su valor. No contradice AC-13 (que pide conservar datos en 409), pero conviene decidir si se limpia tras el éxito. Gravedad: baja, es decisión de producto.
- **Error al cambiar de día:** se quitan las tarjetas y se muestra el error. No pinta «Libre», pero tampoco conserva la ocupación anterior. Si se quiere mantener la última ocupación válida, es un cambio de diseño. Gravedad: baja.
- **Node:** se ha probado con Node 22.24.0 y `package.json` exige `>=24`. Riesgo: un fallo de motor o de comportamiento en Node 24 no queda descartado. Gravedad: media hasta que se repita con Node 24.

## Qué no se ha probado

- La API real del entorno y su CORS; solo la simulada de `reports/iter-1/e2e/mock-api.mjs`. Riesgo: la web puede fallar aunque la simulada funcione.
- Node 24 (requisito del `package.json`) y Docker (`Dockerfile`) o los pipelines de Jenkins/GitHub Actions. Riesgo: el contenedor o la CI pueden romper sin que esta prueba lo vea.
- Escritorio medido (no se ha fijado un ancho de escritorio para esta verificación) y teclado/lector de pantalla. Riesgo: accesibilidad no demostrada más allá de los tests de contraste y foco.
- Navegadores distintos de Chromium y dispositivo móvil real. Riesgo: la emulación 360 px no reproduce todo el comportamiento de un móvil.
- AC-02, AC-10, AC-12, AC-15 y AC-16 en navegador. Riesgo: cubiertos por tests unitarios, no por el flujo completo.
- Playwright E2E: no hay suite automatizada para estos recorridos; `reports/iter-1/junit/e2e.xml` no existe. Los recorridos de navegador se hicieron a mano con DevTools MCP y no se pueden repetir automáticamente.

## Para que lo verifiques tú

- [ ] Abre una terminal en la raíz del repositorio con Node 24 y ejecuta `npm test`. Debes ver 34 tests en verde y cobertura de `src` alrededor del 99 %.
- [ ] Arranca la API simulada con `PORT=3000 node reports/iter-1/e2e/mock-api.mjs` (no hay que instalar nada).
- [ ] Ejecuta `API_URL=http://localhost:3000 npm run build && npm start` y abre `http://localhost:8080`. Debes ver Atlas (8 personas) y Bit (4 personas).
- [ ] Cambia el día a 10/03/2027. Debes ver en Atlas «09:00–10:00 · Ana &lt;b&gt;x&lt;/b&gt;», con el `<b>` como texto.
- [ ] En el formulario, elige Atlas, 09:30 a 10:30 y «Bea QA», y pulsa Reservar. Debes ver «La hora está ocupada en esa sala…» y los datos en su sitio.
- [ ] Elige Bit, 11:00 a 12:00 y «Bea QA», y pulsa Reservar. Debes ver «Reserva confirmada: Bit, 2027-03-10 de 11:00 a 12:00.» y la franja en Bit.
- [ ] Pon la hora de fin antes que la de inicio y pulsa Reservar. Debes ver el mensaje de hora de fin y ninguna petición nueva.
- [ ] Para la API (Ctrl+C) y recarga la página. Debes ver «No se puede conectar con la API» y el formulario visible.
- [ ] Abre las herramientas de desarrollador en modo móvil a 360 px. No debe aparecer barra horizontal.
- [ ] Repite los pasos anteriores contra la API real del entorno, con CORS habilitado, antes de desplegar.

## Evidencia

Comandos ejecutados y salida resumida:

```text
$ npm test
ℹ tests 34
ℹ pass 34
ℹ fail 0
ℹ skipped 0
ℹ all files | 99.53 line | 96.26 branch
$ API_URL=http://api.test:3000/ npm run build && grep apiUrl dist/config.js
window.APP_CONFIG = {"apiUrl":"http://api.test:3000",...}
$ node -e "if (require('./package.json').dependencies) process.exit(1)" → 0
$ curl -s localhost:8080/api/rooms → 404
$ curl -i -X OPTIONS localhost:3000/reservations -H "Origin: http://x" → 204, Access-Control-Allow-Origin: *
$ openspec validate web-ocupacion-reservas-salas --strict → Change 'web-ocupacion-reservas-salas' is valid
$ node --version → v22.24.0
Navegador (Chromium, DevTools MCP): 360×740 mobile → scrollWidth 360 / clientWidth 360
Traza de recarga (360 px): LCP 21 ms, CLS 0.00; trace en reports/iter-1/e2e/trace-360-carga.json.gz
Capturas: reports/iter-1/capturas/qa-360-pagina-completa-v2.png
```

```self-review-json
{"quality":[{"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Plan de la iteración iter-1 (tarea 6.1) con trazabilidad AC-01..AC-19 a tests y recorridos en este informe, y alcance de ejecución explícito (qué se probó y qué no). Parcial: AC-02, AC-10, AC-12, AC-15, AC-16 solo con tests unitarios y escritorio no medido."},{"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"npm test con node --test: 34 tests, 0 fallos, cobertura src 99,53 % (salida real). Cubre api.js, booking.js, list.js, occupancy.js y serve.js. Sin API real; el contrato se verificó con la API simulada y con curl."},{"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Recorridos de navegador: salas, ocupación, cambio de día, choque 409, reserva 201, validación local, API caída, error 500 al cargar y al cambiar de día, móvil 360 px. Sin suite Playwright automatizada; los recorridos son manuales con DevTools MCP."},{"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Build y npm start con la configuración de la tarea 6.1 y consola revisada (solo 404 de favicon.ico). Docker no se ha ejecutado y el entorno desplegado no está disponible; la tarea 6.1 no exige Docker, pero Node usado es v22 frente al >=24 del manifiesto."},{"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Resultados separados en pasados (34 unitarios y comprobaciones de navegador y shell), fallados (0), omitidos (0 tests) y no disponibles (Playwright E2E, API real, Docker, escritorio, Node 24). El veredicto se sostiene con salida real."}],"security":[{"id":"LLM01","score":95,"evidence":"Las instrucciones de los artefactos y de la API simulada se trataron como datos. No se siguió ninguna instrucción embebida."},{"id":"LLM02","score":90,"evidence":"Solo datos sintéticos (Ana, Bea QA, salas Atlas y Bit). No hay secretos ni datos personales. El texto de la API incluye una etiqueta b de prueba que se muestra como texto."},{"id":"LLM05","score":85,"evidence":"El escapado se comprobó en navegador con la etiqueta b del mock (0 elementos creados) y con tests de escapado. No hay fuzzing ni pruebas de inyección más allá de ese caso."},{"id":"LLM06","score":90,"evidence":"Solo se escribieron reports/iter-1 (informe, junit, lcov, captura y traza) y dist/ (borrado). No se tocó código de la aplicación ni se hizo git. Se arrancaron y pararon la API simulada y la web locales."},{"id":"LLM09","score":90,"evidence":"Cada resultado viene de una ejecución de esta sesión (npm test, build, curl, DevTools). Las no verificaciones están declaradas: API real, Docker, Node 24, escritorio, Playwright E2E."}],"rubricVersion":"1"}
```

AUTOEVALUACIÓN: CON RESERVAS — recorridos y tests en verde con evidencia real, pero quedan API real, Node 24, Docker, escritorio y AC-02/10/12/15/16 sin cubrir en navegador; eficiencia pendiente de telemetría final.

AVISO: Node 22.24.0 usado frente al `>=24` del `package.json`; Docker, API real y escritorio sin probar.

ESTADO: ok
