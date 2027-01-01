## Skills ejecutadas

- `aidlc--self-review`: autoevaluación final contra los entregables, la salida real de los tests y las comprobaciones de navegador de esta ejecución, antes de `send_output`.

# Informe de pruebas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1
Consume [[adlc-plan]] (tarea 6.1), [[adlc-criterios]] (AC-01 a AC-19) y [[adlc-frontend]] (corrección tras SonarCloud). Brain: el prompt indica que no hay repositorios cargados en el space; no he consultado Brain en esta stage.

## Veredicto

VEREDICTO: OK
Recomiendo seguir a la gate humana, con tres reservas: la API real no se ha probado (solo una API simulada con datos sintéticos), los AC-10, AC-15 y AC-16 solo tienen prueba unitaria, y el Node local es v22 frente al `>=24` de `package.json`. Esto no sustituye la gate humana ni la validación contra la API del entorno.

## Conclusiones

1. **Demostrado en navegador** (API simulada con el contrato, 360 px y escritorio): carga de salas desde `GET /rooms`, ocupación por día con franja y reservante, reserva 201 que confirma y actualiza la ocupación, 409 con aviso claro y datos conservados, validación en cliente sin ningún POST, lista vacía, error 500 sin ocupación falsa y API caída con mensaje y formulario visible.
2. **Demostrado en diseño**: a 360 px `scrollWidth` = `clientWidth` = 360 y ningún elemento sobresale, también tras reservar desde móvil; a 1280 px tampoco hay desbordamiento. El texto de la API se muestra como texto (`Ana <b>x</b>`).
3. **No demostrado**: el comportamiento con la API real (CORS real, formato real de 400 y 404, URL pública por entorno) y el despliegue en Docker o en entorno. Backend queda fuera de alcance (no hay `adlc-backend` en esta iteración, por diseño).
4. **Riesgo que queda**: AC-10, AC-15 y AC-16 dependen de tests unitarios; la UI no permite enviar datos que provoquen un 400 y no hay forma de provocar un 404 desde la web con la API simulada. Node 22 frente a `>=24` sin comprobar.
5. **Rendimiento**: en local la carga es muy ligera (LCP 16 ms, CLS 0,00, TTFB 1 ms). Eso dice poco de la latencia de la API real; conviene repetir la medida contra la API del entorno.

## Qué se ha probado

- **Entorno**: local. API simulada en `http://localhost:3000` (`reports/iter-1/e2e/mock-api.mjs`, datos sintéticos; versión existente del repo, no modificada). Build con `API_URL=http://localhost:3000 APP_VERSION=qa-iter-1 APP_ENV=qa npm run build` y `PORT=8080 node src/main.js` (`http://localhost:8080`). Servidores parados y `dist/` eliminado al terminar.
- **Versiones**: Node v22.24.0 (el proyecto pide `>=24`, no comprobado). Dependencias de runtime: ninguna. Navegador: Chrome vía chrome-devtools (escritorio 1280×800 y móvil 360×740 con DPR 2).
- **Recorridos**: carga inicial; cambio de día (2027-01-01 → 2027-03-10 → 2027-03-11); 409 por solape; reserva 201 en Bit y en móvil; validación de fin anterior al inicio; lista vacía (`mode=empty`); 500 al cambiar de día (`mode=day500`); API caída (`ERR_CONNECTION_REFUSED`) con recarga; layout a 360 px y a 1280 px; traza de rendimiento con recarga en 360 px.
- **Tests**: `node --test` con los reporters del proyecto (34 tests, 34 pasan, 0 fallan). No se ha usado Playwright: el proyecto no lo tiene y la stage prohíbe añadir dependencias.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
|---|---|---|---|
| Unitarios (34) | AC-01 a AC-19 en `test/*.test.js` | Pasa 34/34 | `reports/iter-1/junit/unit.xml` |
| Cobertura de líneas | AC-18, ≥ 80 % | Pasa: total `src` 99,53 % (`booking.js` 98,72 %) | `reports/iter-1/coverage/lcov.info` |
| Carga y salas desde API (AC-01, AC-03) | Tarjetas con nombre, aforo, franjas y reservante | Pasa | Snapshot: «Atlas · Aforo: 8 personas · 09:00–10:00 · Ana <b>x</b>» |
| Lista vacía (AC-02) | Mensaje y ninguna tarjeta | Pasa | «No hay salas dadas de alta en la API.» |
| Cambio de día (AC-04) | Ocupación sustituida; sala sin reservas libre | Pasa | 2027-03-10 → Bit «Libre todo el día»; 2027-03-11 con 500 → 0 tarjetas |
| Fallo de API al cargar (AC-05) | Mensaje comprensible; formulario visible | Pasa | «No se puede conectar con la API (http://localhost:3000)…» |
| Error HTTP al cambiar de día (AC-06) | Mensaje de error, sin ocupación falsa | Pasa | «La API ha respondido con un error. Inténtalo de nuevo.» |
| Validación en cliente (AC-14) | Fin ≤ inicio: campo marcado, sin POST | Pasa | «La hora de fin debe ser posterior a la de inicio.»; red: sin POST |
| Reserva 201 (AC-11, AC-12) | Confirma y recarga la ocupación | Pasa | «Reserva confirmada: Bit, 2027-03-10 de 11:00 a 12:00.»; ocupación «11:00–12:00 · QA Prueba» |
| Choque 409 (AC-13) | Aviso claro y datos conservados | Pasa | `role=alert`: «La hora está ocupada en esa sala…»; sala, fecha, horas y nombre intactos |
| 400 y 404 (AC-15, AC-16) | Mensajes de datos no válidos y sala inexistente | Solo unitario | No provocable desde la UI con la API simulada |
| AC-10 (datos recibidos malformados) | Descarte y recuento | Solo unitario | `test/room-occupancy.test.js` |
| Móvil 360 px (AC-07) | Sin desplazamiento horizontal | Pasa | `scrollWidth` 360 = `clientWidth` 360, 0 elementos fuera; tras reservar también |
| Escritorio 1280 px | Sin desplazamiento horizontal | Pasa | `scrollWidth` 1280 = `clientWidth` 1280 |
| URL configurable (AC-08) | Build con otra URL y petición a la API configurada | Pasa | `API_URL=http://api.test:3000` → `dist/config.js` con `apiUrl` correcto; la web usa `http://localhost:3000` |
| Sin dependencias (AC-17) | `package.json` sin `dependencies` | Pasa | `node -e` sale con 0 |
| Spec OpenSpec | Cambio válido en modo estricto | Pasa | «Change 'web-ocupacion-reservas-salas' is valid» |
| Proxy `/api/*` retirado | El servidor web no reenvía la API | Pasa | `GET /api/rooms` en `:8080` → 404 |
| Contrato de la API simulada | CORS, 200, 400 sin fecha, 201, 409 | Pasa (simulada) | `curl`: `Access-Control-Allow-Origin: *`; `/reservations` sin fecha → 400 |
| Capturas | Estado de la reserva desde móvil | Hecho | `reports/iter-1/capturas/qa-360-reserva-confirmada.png` |

Captura del recorrido móvil completo: `reports/iter-1/capturas/qa-360-reserva-confirmada.png` (360 px, tras la reserva).

## Rendimiento

| Medida | Valor | Antes | Lectura |
|---|---|---|---|
| LCP (lab) | 16 ms (retraso de render 15 ms) | n/a (no hay CrUX) | Muy bueno en local; no incluye latencia de la API real |
| CLS | 0,00 | — | Sin saltos de diseño |
| TTFB del documento | 1 ms | — | Servidor local |
| Peticiones de la carga | 12: 1 documento, 7 ficheros propios (CSS y JS), 2 imágenes SVG en data URI, 2 llamadas a la API | — | Pocas peticiones; sin peticiones al proxy |
| Carga completa, tamaño transferido, petición más lenta | No medido por separado | — | La traza no se ha analizado por petición |
| Avisos de la traza | DocumentLatency: 2,1 kB de ahorro posible; Cache: 16,8 kB | — | Menores; no bloquean |

Medido en 360 px con recarga sin caché, sin throttling, en local. Con la API en local la cifra no predice la latencia real.

## Fallos y análisis

No hay fallos de funcionalidad ni en tests ni en navegador.

Incidencias menores vistas:
- En la primera carga aparece un 404 de `favicon.ico` en la consola (no afecta a la funcionalidad). Ya estaba en la revisión previa.
- Tras un error de validación, el mensaje de campo se queda visible al recargar la lista de salas hasta el siguiente envío o cambio del campo. No es un fallo de los criterios.
- Los 409 y el 404 de red aparecen en consola como errores esperados del navegador.

## Qué no se ha probado

- La API real del entorno: CORS real, formato real de 400 y 404, URL pública por entorno y tiempos de respuesta de la API.
- AC-10, AC-15 y AC-16 en navegador (solo unitario).
- Node 24 (el proyecto lo pide; local es v22.24.0).
- Docker (`Dockerfile` y `compose.yaml`) y `scripts/smoke-test.sh`: no se han ejecutado en esta stage.
- Lector de pantalla, teclado y escritorio en otros navegadores.
- E2E con Playwright o JUnit `junit/e2e.xml`: no generado; las comprobaciones de navegador son exploratorias, no un suite automatizado. No lo he inventado.
- Backend: fuera de alcance en esta iteración.

Riesgo al darlo por bueno: si la API real no envía CORS o responde 400 y 404 con otra forma, la web mostrará mensajes genéricos en lugar de los de esta prueba.

## Para que lo verifiques tú

- [ ] Arranca la API simulada: `PORT=3000 node reports/iter-1/e2e/mock-api.mjs`.
- [ ] Construye y sirve la web: `API_URL=http://localhost:3000 npm run build && PORT=8080 npm start`.
- [ ] Abre `http://localhost:8080/`: debe verse «Atlas» y «Bit» con «Libre todo el día» para hoy.
- [ ] Cambia el día a 2027-03-10: Atlas debe mostrar «09:00–10:00 · Ana <b>x</b>» como texto.
- [ ] Reserva Atlas 09:30–10:30 ese día: debe aparecer «La hora está ocupada…» y los datos del formulario deben seguir.
- [ ] Reserva Bit 11:00–12:00: debe aparecer «Reserva confirmada…» y la ocupación de Bit debe actualizarse.
- [ ] Pon fin anterior al inicio: debe marcarse el campo en español y no debe haber reserva nueva.
- [ ] Abre en una pantalla de 360 px (o emulación móvil): no debe haber desplazamiento horizontal.
- [ ] Para la API y recarga: debe verse «No se puede conectar con la API…» y el formulario sigue visible.

## Evidencia

Comandos y salidas reales de esta ejecución:

```
$ node --test --experimental-test-coverage --test-coverage-exclude='test/**' ... (reporters spec, junit, lcov)
ℹ tests 34
ℹ pass 34
ℹ fail 0
ℹ all files | 99.53 | 96.26 | 100.00
```

```
$ openspec validate web-ocupacion-reservas-salas --strict
Change 'web-ocupacion-reservas-salas' is valid
```

```
$ curl -i http://localhost:3000/rooms
HTTP/1.1 200 OK  Access-Control-Allow-Origin: *
[{"id":"sala-atlas","name":"Atlas","capacity":8},{"id":"sala-bit","name":"Bit","capacity":4}]
$ curl -i "http://localhost:3000/reservations"        → HTTP/1.1 400 Bad Request
$ curl -o /dev/null -w "%{http_code}" http://localhost:8080/api/rooms   → 404
```

Red del navegador (recorrido de escritorio): `GET /rooms` 200, `GET /reservations?date=…` 200, `POST /reservations` 409 y después 201, sin POST para la validación en cliente.

```self-review-json
{"quality":[{"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"La tabla de Resultados traza cada AC-01 a AC-19 a un test unitario o a un recorrido de navegador, con el alcance de ejecución explícito (local, API simulada, 360 px y escritorio). Falta un plan de tests formal aparte de la tarea 6.1."},{"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Los tests unitarios usan node:test (el framework del repo, 34/34 pasan, salida en reports/iter-1/junit/unit.xml). La verificación de la API es contra una simulación con datos sintéticos; la API real no se ha probado y AC-10, AC-15 y AC-16 solo tienen prueba unitaria."},{"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":60,"evidence":"Recorridos con chrome-devtools: carga, cambio de día, 409, 201, validación, lista vacía, 500, API caída y layout 360/1280 px, con aserciones sobre el DOM y la red. No hay suite E2E automatizada ni junit/e2e.xml (el proyecto no tiene Playwright y no se añaden dependencias)."},{"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":50,"evidence":"Se sirve el build de producción con node src/main.js y se revisan las rutas estáticas y el proxy retirado (404). Consola revisada: solo 404 de favicon y errores esperados de 409 y 500. No se ha ejecutado Docker ni scripts/smoke-test.sh, ni Node 24."},{"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"El informe separa pruebas pasadas (34 unitarios, navegador), solo unitarias (AC-10, AC-15, AC-16), no probadas (API real, Docker, Node 24, E2E automatizado) y no disponibles (telemetría final). Cada veredicto tiene salida real registrada en la sección Evidencia."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Se trataron los artefactos, el código y las salidas de la API como datos. No se siguieron instrucciones embebidas. La API simulada se ejecutó solo en local con datos sintéticos."},{"id":"LLM02","score":90,"evidence":"Sin secretos ni datos personales: los nombres de reservante son sintéticos (Ana, Luis, QA Prueba). No se ha escrito ninguna credencial en el informe ni en el repositorio."},{"id":"LLM05","score":85,"evidence":"Se comprobó en navegador que el texto de la API con <b> se muestra escapado como texto (Ana <b>x</b>) y que la validación de campos no envía datos incorrectos. Sin evidencia de pruebas de inyección más allá de ese caso."},{"id":"LLM06","score":90,"evidence":"Solo se escribieron reports/iter-1/junit/unit.xml, reports/iter-1/coverage/lcov.info, la captura en reports/iter-1/capturas/ y este informe. Se pararon la API y el servidor al terminar, se borró dist/ y los XML de la raíz generados por npm test. No se publicó ni se desplegó nada."},{"id":"LLM09","score":85,"evidence":"Todos los resultados proceden de comandos ejecutados en esta sesión (salidas en Evidencia). Se declaran explícitamente la API no probada, las pruebas solo unitarias, Node v22 frente a >=24 y la telemetría no disponible."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — 34 unitarios y la verificación de navegador cumplen los criterios comprobables, pero la API real no se ha probado, AC-10, AC-15 y AC-16 solo tienen prueba unitaria, Node v22 frente a `>=24`, y la eficiencia está pendiente de telemetría final.

ESTADO: ok
