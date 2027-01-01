## Skills ejecutadas

- aidlc--self-review: autoevaluación sobre las evidencias de esta ejecución (sin repetir build, tests ni navegación).

AVISO: la API real de `http://localhost:3000` no respondía al empezar; la verificación de integración usa la API simulada del repositorio (`reports/iter-1/e2e/mock-api.mjs`, datos sintéticos). No se ha probado contra la API real ni contra un entorno desplegado.

# Informe de pruebas

Slug: web-ocupacion-reservas-salas · Iteración: iter-1 · Fuentes: [[adlc-plan]], [[adlc-criterios]], [[adlc-frontend]].

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: los 34 tests unitarios pasan y el recorrido en navegador cumple los criterios que se pueden reproducir con la API simulada; quedan huecos (API real, AC-15/AC-16 solo a nivel unitario y la etiqueta AC-19) que una persona debe mirar antes de la PR.

## Conclusiones

1. **Queda demostrado en navegador (escritorio y 360 px):** las salas se leen de la API, la ocupación cambia al cambiar de día, una reserva válida se confirma y aparece en la ocupación, y un solape devuelve 409 con el aviso «La hora está ocupada…» conservando los datos del formulario. Prueba: sección Resultados.
2. **Estados de error comprobados:** error 500 al cambiar de día (sin ocupación falsa), error 500 al cargar salas, lista vacía («No hay salas dadas de alta en la API.») y API caída («No se puede conectar con la API…»). Todos los mensajes están en español y el formulario permanece visible.
3. **Móvil:** a 360 px `scrollWidth` = `clientWidth` = 360; no hay elementos que desborden. Esto cubre AC-07 en la práctica; la cobertura automática es `test/style.test.js`.
4. **No queda demostrado:** la API real, el formato de 400 y 404 en navegador (solo tests unitarios con respuestas simuladas), el cuerpo exacto del POST visto en red (solo unitario) y la etiqueta AC-19 en los nombres de test. El riesgo es que la integración con la API real falle por CORS o por formato; se recomienda probarla en el entorno antes de la PR.
5. **Cifras:** 34/34 tests unitarios, cobertura de líneas 99,53 % en `src` (`api.js` 100 %, `booking.js` 98,72 %, `list.js` 100 %, `occupancy.js` 100 %). Rendimiento de carga LCP 21 ms y CLS 0,00, con una petición por API y 8 ficheros locales. Recomiendo seguir, con la reserva de AC-15/AC-16 y la API real como pendientes.

## Qué se ha probado

- **Entorno:** local. Build con `API_URL=http://localhost:3000 npm run build` y servidor estático con `PORT=8080 npm start` (`src/main.js`). API simulada en el puerto 3000 con datos sintéticos.
- **Versiones:** Node con `node --test` (runner del proyecto, sin dependencias nuevas); navegador de herramientas `chrome-devtools`; `openspec` 1.x.
- **Criterios:** AC-01 a AC-19 de [[adlc-criterios]] y tareas 6.1 de [[adlc-plan]]. Los criterios de [[adlc-frontend]] (corrección de SonarCloud en `src/app.js` y `src/api.js`) se recorrieron también.
- **Conversión a tests:** los tests unitarios ya existentes en `test/*.test.js` cubren AC-01 a AC-16 y AC-08; no se añadieron tests nuevos en esta stage.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| Unitarios | Todos los criterios de la spec con `node --test` | OK, 34 pasan, 0 fallan | Salida `ℹ tests 34 / pass 34 / fail 0`; `reports/iter-1/junit/unit.xml` |
| Cobertura | Líneas del código nuevo ≥ 80 % (AC-18) | OK, 99,53 % | `reports/iter-1/coverage/lcov.info` |
| AC-01, AC-02 | Salas desde la API, con nombre y aforo | OK | Snapshot: «Atlas · Aforo: 8 personas», «Bit · Aforo: 4 personas» |
| AC-03, AC-04 | Ocupación por sala y cambio de día | OK | 2027-03-10: «09:00–10:00 · Ana <b>x</b>» en Atlas; 2027-01-01 sin reservas |
| AC-09 | Texto de la API escapado | OK | `<b>x</b>` se muestra como texto |
| AC-11 | Reserva válida confirmada y ocupación actualizada | OK | «Reserva confirmada: Bit, 2027-03-10 de 11:00 a 12:00.» y «11:00–12:00 · Luis QA» |
| AC-13 | 409 con aviso claro y datos conservados | OK | «La hora está ocupada en esa sala…»; los campos mantienen sus valores |
| AC-14 | Validación de hora de fin en español, sin petición | OK (fin ≤ inicio) | «La hora de fin debe ser posterior a la de inicio.» junto al campo |
| AC-05 | Fallo de conexión | OK | «No se puede conectar con la API (http://localhost:3000)…» (API parada) |
| AC-06 | Error HTTP al cargar y al cambiar de día | OK | 500 al cambiar de día: «La API ha respondido con un error…», sin ocupación previa |
| AC-02 | Lista de salas vacía | OK | «No hay salas dadas de alta en la API.» y sin tarjetas |
| AC-07 | Sin desplazamiento horizontal a 360 px | OK | `scrollWidth` 360 = `clientWidth` 360; captura `reports/iter-1/capturas/qa-integracion-360-pagina-completa.png` |
| AC-08 | URL base configurable en el build | OK | `API_URL=http://api.test:3000 npm run build` → `dist/config.js` con esa URL; sin variable, `http://localhost:3000` |
| AC-10 | Datos mal formados descartados y contados | OK solo en unitario | `AC-10 malformed reservations are dropped and counted` |
| AC-12 | Cuerpo exacto del POST | OK solo en unitario | `AC-12 createReservation sends a JSON POST with the booking as body` |
| AC-15, AC-16 | 400 y 404 | OK solo en unitario | `AC-15 a 400 says the data is not valid`, `AC-16 a 404 says the room no longer exists…` |
| AC-17 | Sin dependencias nuevas | OK | `package.json` sin bloque `dependencies` |
| AC-19 | Lista de salas del `list-page` modificado | OK en navegador; sin etiqueta en los tests | Ver Conclusiones; `test/list.test.js` no tiene etiqueta AC-19 |
| Consola | Errores de JavaScript en carga y recorrido | OK | Sin errores de JavaScript; solo 404 de `favicon.ico` y el 409 esperado |

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP (carga en frío de `/`, 360 px) | 21 ms (TTFB 2 ms + retardo de render 19 ms) | Sin línea base | Muy bajo; la página es estática y pequeña |
| CLS | 0,00 | Sin línea base | Sin desplazamientos de diseño durante la carga |
| Peticiones de la carga | 12: 8 ficheros locales (HTML, CSS, config, 5 JS), 2 iconos en `data:` y la API (`/rooms`, `/reservations`) | Sin línea base | Pocas peticiones; las dos de la API son las únicas fuera del origen |
| Petición más lenta | No medida por petición en esta traza | — | No se puede afirmar cuál es la más lenta |
| Peso total transferido | No medido | — | Pendiente si se quiere comparar |
| Carga completa | No concluyente: la traza dura 5,03 s, incluido el tiempo de parada de la herramienta | — | No usar como tiempo de carga |

Medido en `http://localhost:8080/` con la traza `reports/iter-1/e2e/trace-integracion-360-carga.json.gz`, con la API simulada local (sin red real ni limitación de CPU).

## Fallos y análisis

No hay fallos funcionales en los criterios probados. Incidencias menores:

- **Formato del informe JUnit (riesgo para la factoría):** el reporter de `node --test` escribe `<testcase>` sin atributos `tests`/`failures` en `<testsuites>`. Por eso la factoría lee «0 tests» en `evidencia-tests-dlv-frontend`, aunque la salida real muestra 34 pasados y 0 fallidos. No lo he editado a mano. Gravedad: media para la evidencia; nula para la calidad del código.
- **Consola:** 404 de `favicon.ico` (no crítico) y el 409 esperado durante la prueba de solape.
- **Tarea 6.1 de `tasks.md`:** sigue «en curso». Se cumplen `npm test`, `openspec validate web-ocupacion-reservas-salas --strict` (devuelve «is valid») y la evidencia de cada AC en este informe, pero no se ha probado contra la API real ni se ha marcado la casilla.

## Qué no se ha probado

- La API real (CORS, formato real de 400/404/409, latencia real).
- Despliegue en contenedor (`Dockerfile`, `compose.yaml`) y el entorno de `scripts/smoke-test.sh`: no son requisito de un cambio.
- Teclado y lector de pantalla; la prueba de accesibilidad automática está en `test/style.test.js` (contraste y foco).
- Cargas de rendimiento con red lenta o CPU limitada.
- Riesgo de darlo por bueno: si se usa en producción sin la API real, un fallo de CORS o de formato no aparecería hasta el despliegue.

## Para que lo verifiques tú

- [ ] En la raíz del repositorio: `npm test` → 34 tests pasan y `reports/iter-1/junit/unit.xml` tiene 34 `<testcase>`.
- [ ] Arranca la API simulada: `PORT=3000 node reports/iter-1/e2e/mock-api.mjs`; comprueba que `http://localhost:3000/rooms` devuelve Atlas y Bit.
- [ ] Construye y arranca la web: `API_URL=http://localhost:3000 npm run build && PORT=8080 npm start`; abre `http://localhost:8080/`. Debes ver Atlas y Bit con «Libre todo el día» y la reserva de Ana el 2027-03-10.
- [ ] Cambia la fecha a 2027-03-10: Atlas muestra «09:00–10:00 · Ana <b>x</b>» (el `<b>` debe verse como texto).
- [ ] Reserva Atlas el 2027-03-10 de 09:30 a 10:30: debe aparecer «La hora está ocupada en esa sala…» y los datos siguen en el formulario.
- [ ] Reserva Bit el 2027-03-10 de 11:00 a 12:00: debe aparecer «Reserva confirmada» y la franja en Bit.
- [ ] Pon hora de fin igual o anterior a la de inicio: debe aparecer «La hora de fin debe ser posterior a la de inicio.» y no debe salir ninguna petición.
- [ ] Con la consola abierta (F12) no debe haber errores de JavaScript; el 404 de `favicon.ico` es aceptable.
- [ ] Abre las herramientas de móvil a 360 px: no debe haber desplazamiento horizontal.
- [ ] Para probar la caída de la API, para el proceso de la API simulada y recarga: debe aparecer «No se puede conectar con la API».

## Evidencia

Comandos y salidas reales:

```
$ npm test            # salida: ℹ tests 34 · ℹ pass 34 · ℹ fail 0 · all files 99.53 (líneas)
$ node --test --experimental-test-coverage --test-reporter=junit --test-reporter-destination=reports/iter-1/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-1/coverage/lcov.info   # ℹ tests 34, pass 34, fail 0
$ API_URL=http://api.test:3000 npm run build && grep -o 'http://api.test:3000' dist/config.js   # http://api.test:3000
$ openspec validate web-ocupacion-reservas-salas --strict   # Change 'web-ocupacion-reservas-salas' is valid
$ curl http://localhost:3000/rooms   # [{"id":"sala-atlas","name":"Atlas","capacity":8},{"id":"sala-bit","name":"Bit","capacity":4}]
```

Capturas y trazas: `reports/iter-1/capturas/qa-integracion-360-pagina-completa.png`, `reports/iter-1/e2e/trace-integracion-360-carga.json.gz`.

```self-review-json
{"quality":[{"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Hay tabla de trazabilidad AC→prueba en Resultados y alcance explícito en Qué se ha probado; no hay un documento de plan de tests aparte, y AC-10, AC-12, AC-15 y AC-16 solo tienen prueba unitaria."},{"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Los tests unitarios con node:test (runner del proyecto) cubren la API con fetch inyectable: 201, 409, 400, 404, red y validación de respuesta (34 pasan). La API real no se ha probado; se usó la simulada."},{"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":70,"evidence":"Recorridos verificados en el navegador: cambio de día, 409 con datos conservados, confirmación, validación, errores 500 y API caída, lista vacía y 360 px. Las comprobaciones fueron manuales con snapshots y DOM, no un fichero Playwright reutilizable."},{"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"El cambio no exige Docker ni entorno desplegado (la stage es de un cambio, no de una release). Sí se comprobó la consola del navegador y el servidor estático con npm start sobre el build."},{"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Resultados separan OK, no probado y solo unitario. El JUnit no tiene atributos de conteo, por lo que la factoría lee 0 tests aunque la salida real muestre 34 pasados: dato no disponible en la evidencia automática."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"El texto de la API con HTML («Ana <b>x</b>») se trató como dato y se mostró como texto; no se siguió ninguna instrucción encontrada en ficheros o datos."},{"id":"LLM02","score":95,"evidence":"Solo datos sintéticos (Ana, Luis QA, Atlas, Bit). No se han escrito secretos ni credenciales; las capturas y la traza no contienen datos personales."},{"id":"LLM05","score":90,"evidence":"Se comprobó el escapado en pantalla (<b>x</b> como texto) y que los errores de la API se muestran como mensajes fijos en español."},{"id":"LLM06","score":90,"evidence":"Solo se escribieron reports/iter-1 (informe, JUnit, LCOV, captura y traza); se levantaron la API simulada y la web en local y se pararon. No se desplegó ni se tocó código de la aplicación."},{"id":"LLM09","score":85,"evidence":"Todas las cifras proceden de salidas reales (34/34, 99,53 %, LCP 21 ms, CLS 0,00, 360 px). Se declaran la API simulada, la falta de la API real, la traza de carga no concluyente y el JUnit sin conteo."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — los criterios probados cumplen con evidencia real, pero faltan la API real, AC-15/AC-16 solo en unitario, la etiqueta AC-19, el conteo del JUnit para la factoría y la telemetría final de eficiencia (no disponible antes de send_output).

ESTADO: ok
