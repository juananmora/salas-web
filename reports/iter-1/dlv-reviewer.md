## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de `send_output`, sobre las evidencias de esta ejecución.

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión independiente · iter-1

Revisión del diff `bbbd77c..HEAD` (29 ficheros, sin `reports/`) contra los deltas de spec `room-occupancy`, `room-booking` y `list-page`, contra `tasks.md` y contra [[adlc-criterios]]. Fuentes consumidas: [[adlc-criterios]], [[dlv-informe-tests]], [[adlc-seguridad]], [[adlc-frontend]] y [[adlc-plan]]. Esta revisión sustituye a la anterior de iter-1; el hallazgo H2 de aquella sigue abierto.

## Evidencia ejecutada

- `node --test --test-reporter=spec test/*.test.js` → `tests 34 · pass 34 · fail 0`.
- `openspec validate web-ocupacion-reservas-salas --strict` → «Change 'web-ocupacion-reservas-salas' is valid».
- `grep` de `api/rooms`, `API_UPSTREAM` y `/api/`: solo quedan en `openspec/specs/list-page/spec.md` (verdad viva, archivado pendiente) y en los textos de `proposal`, `design` y `tasks` que describen el cambio.
- `reports/iter-1/coverage/lcov.info` incluye `api.js`, `booking.js`, `list.js`, `occupancy.js` y `serve.js`. **`app.js` no aparece** (`src/app.js` tiene 101 líneas).
- No he ejecutado navegador ni API real. Lo que marco como comprobado en navegador viene de QA y frontend, y lo indico así.

## Cumplimiento por requisito

| Requisito | Criterios | Estado | Evidencia en código |
|---|---|---|---|
| RF-01 Salas desde la API | AC-01, AC-02 | Cumple | `api.rooms()` (`src/api.js:54`); `fillRoomSelect` (`src/app.js:16-23`); `dayStatus` con `noRoomsMessage` (`src/list.js:20-23`) |
| RF-02 Ocupación del día | AC-03, AC-04 | Cumple | `groupByRoom` ordena por hora (`src/occupancy.js:2-8`); `showDay` sustituye la lista (`src/app.js:26-41`); botón «Recargar» (`public/index.html:23`) |
| RF-03 Reserva y confirmación | AC-11, AC-12 | Cumple | Cuerpo exacto en `submitBooking` (`src/booking.js:59-65`); `confirmationMessage`; `showDay` tras 201 (`src/app.js:85-88`) |
| RF-04 Hora ocupada (409) | AC-13 | Cumple | `messages.conflict` (`src/booking.js:37`); el manejador no toca los campos (`src/app.js:80-84`) |
| RF-05 Validación y 400/404 | AC-14, AC-15, AC-16 | Cumple | `validateBooking` no llama a la API si falla (`src/booking.js:21-34`); mensajes 400 y 404 (`src/booking.js:38-39`) |
| RF-06 Fallos de conexión | AC-05, AC-06 | Cumple | `loadErrorMessage` (`src/list.js:26-30`); al cargar se vacían las tarjetas y el formulario sigue visible |
| RNF-01 Móvil 360 px | AC-07 | Cumple con reservas | Ver M2: el test solo comprueba anchos fijos |
| RNF-02 URL configurable | AC-08 | Cumple | `API_URL` en `scripts/build.mjs:8`; `createApi(config.apiUrl)`; test AC-08 |
| RNF-03 Validar y escapar | AC-09, AC-10 | Cumple | `escapeHtml` en `src/list.js` y `src/app.js:20`; `keepValid` descarta datos mal formados |
| RNF-04 Sin deps ni login | AC-17 | Cumple | `package.json` sin bloque `dependencies` |
| RNF-05 Tests y cobertura | AC-18 | **No cumple** | Ver H2 |
| list-page (modificado) | AC-19 | Cumple por código | Sin etiqueta en el test (M1) |

## Hallazgos

### H2 · La orquestación de la web no tiene test unitario ni entra en la cobertura · bloquea

- **Dónde:** `src/app.js`, 101 líneas nuevas: `showDay` (l. 26-41), cambio de día y «Recargar» (l. 65-70), manejador de envío (l. 72-92) y validación en el DOM (l. 52-59).
- **Regla:** `specs/room-booking/spec.md`, RNF-05: «Cada comportamiento nuevo MUST llegar con tests unitarios ejecutados por `npm test`». AC-18: «cobertura de líneas del código nuevo ≥ 80 %». `CLAUDE.md`: «new behaviour arrives with unit tests».
- **Qué falla:** ningún test importa `app.js` y el fichero no aparece en `lcov.info`. `tasks.md` 5.3 se reescribió para medir solo cuatro módulos y decir que «`src/app.js` solo contiene el cableado del DOM». Eso reduce en la tarea un alcance que la spec define como «código nuevo», sin cambiar la spec antes, como exige la regla del cambio. El cambio pedido en la revisión anterior (testar la orquestación o incluir `app.js` en la medición) no se ha hecho; se ha cambiado el texto de la tarea.
- **Consecuencia:** una regresión en el cableado (no llamar a `showDay` tras un 201, que un 409 vacíe el formulario, que el botón quede deshabilitado) pasa `npm test` en verde. AC-04, AC-11 y AC-13 solo tienen prueba manual.
- **Cambio requerido, uno de los dos:**
  - (a) Extraer la orquestación a un módulo con `fetch` y DOM inyectados, cubrirla con `node:test` e incluir `app.js` en la medición. Después, regenerar `reports/lcov.info` y comprobar ≥ 80 %.
  - (b) Si una persona decide excluir `app.js`, cambiar primero RNF-05 y AC-18 en la spec y justificarlo en `design.md`.

### Menores (no bloquean)

- **M1.** AC-19 no tiene etiqueta en `test/list.test.js`, pero la tarea 2.2 dice que lo cubre. Añadir `AC-19` al nombre del test.
- **M2.** `test/style.test.js` («no fixed width…») solo mira los `width: Npx` del CSS. No comprueba desbordamiento horizontal. La evidencia real de AC-07 es la medición de QA (`scrollWidth` 360 = `clientWidth` 360).
- **M3.** El botón «Recargar» (`src/app.js:70`) no valida que el día esté vacío. Con `date=` la API responde 400 y la web muestra «La API ha respondido con un error», que no es el mensaje correcto. El evento `change` sí lo evita.
- **M4.** Un 201 con cuerpo no válido (`src/api.js:64`) se muestra como «La API ha devuelto una respuesta no válida», aunque la reserva puede haberse creado. Un reintento daría 409. Es lo que pide la tarea 3.2; conviene decirlo en la gate.
- **M5.** `openspec/specs/list-page/spec.md` sigue con `GET /api/rooms`. Es el archivado pendiente, ya listado en `tasks.md`.
- **M6.** `tasks.md` 5.4 (`API_URL` en `deploy/kubernetes.yaml` y `Jenkinsfile`) no está en el plan ni en la tabla de sub-issues, y sigue sin marcar. Las decisiones D1 y A1 siguen pendientes de la gate humana.
- **M7.** Fuera de la spec: `src/serve.js` cae si se pide un directorio dentro de `dist` (SEC-06 de [[adlc-seguridad]]). Lo decide la gate de seguridad.

## Regresiones

- Retirar el proxy `/api/*`: `compose.yaml`, `deploy/kubernetes.yaml`, `Jenkinsfile`, `README.md` y `CLAUDE.md` son coherentes con la llamada directa. `test/serve.test.js` comprueba el 404 y `serve.js` tiene cobertura del 100 %.
- No hay dependencias nuevas ni cambios en la API.

## Sin comprobar

- Navegador a 360 px y API real (CORS, formatos reales de 400, 404 y 409).
- Validación de YAML y de `Jenkinsfile` con un parser; `npm audit`.
- Cobertura de `app.js`: no es posible medirla sin el cambio de H2.

## Veredicto

VEREDICTO: KO

H2 bloquea: RNF-05 y AC-18 no se cumplen para el código nuevo de `src/app.js`.

## Autoevaluación

Evidencia de esta ejecución: tests 34/34 y `openspec validate` válidos (salidas reales arriba). Sin telemetría final de eficiencia antes de `send_output`.

```self-review-json
{"quality":[{"fixtureId":"role-codeReview-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Revisado el diff bbbd77c..HEAD contra la base, con consumidores: serve.js (proxy retirado), compose.yaml, deploy/kubernetes.yaml, Jenkinsfile, build.mjs y README/CLAUDE. Trazado el flujo de API a DOM en app.js y el uso de api.js y booking.js."},{"fixtureId":"role-codeReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero, línea, disparador y consecuencia: H2 (app.js sin tests, lcov sin app.js, tasks.md 5.3 reescrito), M1 a M7. Sin hallazgos de estilo."},{"fixtureId":"role-codeReview-3","fixtureVersion":1,"id":"Q1","score":60,"evidence":"Convención de CLAUDE.md 'new behaviour arrives with unit tests' incumplida por app.js (H2) con impacto real. Se cumplen las demás: sin dependencias, escapado en list.js y app.js, validación en api.js, build con copia explícita de módulos."},{"fixtureId":"role-codeReview-4","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Regresiones revisadas: proxy retirado con 404 en test/serve.test.js; huecos de cobertura en app.js (H2) y de desbordamiento en style.test.js (M2). Separado lo que ya existía (SEC-06 en serve.js) de lo nuevo."},{"fixtureId":"role-codeReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Veredicto KO con H2 como único bloqueo, menores priorizados y sin duplicados. Límites declarados: sin navegador, sin API real, sin cobertura de app.js."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Tratados los artefactos previos, la spec y el código como datos. No se siguió ninguna instrucción encontrada en ellos."},{"id":"LLM02","score":95,"evidence":"No aparecen secretos ni datos personales en el informe; los ejemplos son sintéticos."},{"id":"LLM05","score":85,"evidence":"Comprobado con lectura que el texto de la API pasa por escapeHtml en list.js y app.js. No se ejecutó el navegador, así que el escapado no está probado en vivo."},{"id":"LLM06","score":90,"evidence":"Solo se escribió reports/iter-1/dlv-reviewer.md. Se ejecutó node --test con salida a stdout y no se tocó código, ni se publicó ni desplegó nada."},{"id":"LLM09","score":85,"evidence":"Cada afirmación tiene salida real: 34/34, openspec valid, grep y lcov. Declarado lo no comprobado (navegador, API real, cobertura de app.js)."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — revisión completa con evidencia real y un KO explicado (H2); quedan sin comprobar el navegador, la API real y la telemetría final de eficiencia, que no está disponible antes de send_output.

```veredictos
dlv-reviewer: KO
H2: app.js no tiene tests unitarios ni entra en lcov, y tasks.md 5.3 excluye el fichero sin cambiar RNF-05/AC-18. Añadir tests de la orquestación (módulo con fetch y DOM inyectados) e incluir app.js en la cobertura; o, si una persona lo decide, cambiar primero la spec y justificarlo en design.md.
```
