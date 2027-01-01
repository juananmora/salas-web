## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los artefactos de entrada (`adlc-prd`, `adlc-review`, `dlv-informe-tests`, `adlc-seguridad`) y el estado del working tree. En esta stage solo se ha ejecutado `npm test` para comprobar el estado; no se han repetido builds, despliegues ni pruebas de navegador.

# Cierre · web-ocupacion-reservas-salas (iter-1)

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

## Resumen

- Portal estático (HTML, CSS y módulos ES, sin dependencias de runtime) que lista las salas desde `GET /rooms`, muestra la ocupación del día desde `GET /reservations?date=` y reserva con `POST /reservations`. Origen: `adlc-solicitud`; requisitos en `adlc-prd` (RF-01 a RF-06, RNF-01 a RNF-05).
- Tests: QA registró 34 pasan y 0 fallan (`dlv-informe-tests`). En esta stage, `npm test` terminó con el informe de cobertura: líneas de `src/` al 99,53 %. `src/app.js` no aparece en el LCOV.
- La revisión independiente (`adlc-review`) dio **KO** solo por H2. La corrección humana de abajo acepta ese riesgo.

## Riesgo H2 aceptado (decisión humana)

Corrección del equipo (Luis Martín): **se acepta H2**. `src/app.js` (101 líneas: `showDay`, cambio de día, «Recargar», envío y validación del DOM) no tiene tests unitarios ni entra en la cobertura.

Consecuencias, que quedan registradas:
- **RNF-05 y AC-18 no se cumplen de forma literal para `src/app.js`.** Se cumplen para los módulos medidos (`api.js`, `booking.js`, `list.js`, `occupancy.js`: 99,53 % en `src/`). El dictamen KO de `adlc-review` se mantiene como texto original; la aceptación lo supera para esta iteración.
- AC-04, AC-11 y AC-13 se verifican solo en navegador (`dlv-informe-tests`), no en `npm test`.
- Sin código ni spec cambiados por H2. `tasks.md` 5.3 ya dice que `app.js` no está en el informe; la spec queda como está.
- **Condición de la aceptación:** ampliar los tests de `src/app.js` (orquestación: `showDay`, cambio de día, envío con 201, 409 y 400, y cableado del DOM) **antes de usar la aplicación de verdad**. No bloquea la PR; sí bloquea su uso real.

## Criterios de aceptación

Evidencia tomada de `dlv-informe-tests` (QA, iter-1) y de `adlc-review`.

| AC | Resultado | Evidencia |
| --- | --- | --- |
| AC-01 | Cumple | Navegador: «2 salas el 2027-01-01.»; unit `AC-01` |
| AC-02 | Cumple | Navegador `mode=empty`; unit `AC-02` |
| AC-03 | Cumple | Navegador: franjas y reservante; Bit «Libre todo el día» |
| AC-04 | Cumple (verificado en navegador; H2 aceptado) | Navegador: cambio de día; unit `AC-04` y `requestGate` |
| AC-05 | Cumple | Navegador con API parada: mensaje de conexión, formulario visible |
| AC-06 | Cumple | Navegador `mode=day500`: sin ocupación falsa |
| AC-07 | Cumple | 360 px: `scrollWidth` 360 = `clientWidth` 360 |
| AC-08 | Cumple | `apiUrl` del build; `GET /api/rooms` → 404 |
| AC-09 | Cumple | «Ana <b>x</b>» como texto; unit `AC-09` |
| AC-10 | Cumple (solo unitario) | Unit `AC-10`; no reproducido en navegador |
| AC-11 | Cumple (verificado en navegador; H2 aceptado) | Navegador: 201 confirma y recarga la ocupación |
| AC-12 | Cumple (unitario para el cuerpo) | Unit `AC-12`; el cuerpo no se inspeccionó en navegador |
| AC-13 | Cumple (verificado en navegador; H2 aceptado) | Navegador: 409 con aviso y datos conservados |
| AC-14 | Cumple | Navegador: validación en cliente, sin `POST` nuevo |
| AC-15 | Cumple (solo unitario) | Unit `AC-15` |
| AC-16 | Cumple (solo unitario) | Unit `AC-16` |
| AC-17 | Cumple | `package.json` sin bloque `dependencies` |
| AC-18 | **No cumple para `src/app.js`** (H2 aceptado); cumple para los módulos medidos (99,53 %) | 34/34; `src/app.js` fuera del LCOV |
| AC-19 | Cumple por código; etiqueta ausente en tests | Navegador; `test/list.test.js` sin etiqueta AC-19 (M1 de `adlc-review`) |

`openspec validate web-ocupacion-reservas-salas --strict` → «is valid» (`dlv-informe-tests`).

## Seguridad

`adlc-seguridad` dio veredicto OK sin hallazgos altos ni críticos. Pendiente antes de pre o pro: SEC-01 (cabeceras en `src/serve.js`) y SEC-06 (`EISDIR` que tumba el proceso al pedir un directorio; no alcanzable con el build actual). SEC-04 (sin autenticación) es riesgo aceptado por el intent.

## Pendiente

- **Ampliar los tests de `src/app.js` antes de usar la aplicación de verdad** (condición de H2).
- **Tarea 5.4 sin marcar:** `API_URL` por entorno en `deploy/kubernetes.yaml` y `Jenkinsfile`. La URL pública de dev, pre y pro la define quien configura los jobs. SEC-07 (validar `API_URL` antes del `sed`) es endurecimiento de esa misma tarea.
- **Conciliar estados:** la tabla de sub-issues marca 2.2 y 4.2 «en curso» y 6.1 «pendiente», mientras `tasks.md` las marca `[x]`. No se ha cambiado ninguno de los dos; la decisión queda para la gate.
- **Archivo del cambio:** `openspec/specs/list-page/spec.md` aún dice `GET /api/rooms`. Se archiva en la stage «Archivar la spec», tras la aprobación de la PR.
- **Sin probar aquí:** API real (CORS, 400 y 404 reales), Node 24 (el proyecto exige `>=24`; aquí se usó v22.24.0), Docker y despliegue. La verificación de integración se hizo contra la API simulada.
- **Rendimiento:** medido solo en local con la API simulada.
- **Menores:** favicon 404 (F-01); contadores de JUnit (F-02): `node --test` no escribe conteos en `<testsuites>`, así que la factoría lee 0 tests.

## Cómo probarlo

1. `npm test`.
2. `API_URL=http://localhost:3000 npm run build && npm start`, y abrir `http://localhost:8080`.
3. Con la API de `localhost:3000` (o la del entorno): cambiar de día, reservar en una franja ocupada (debe salir el aviso de hora ocupada con los datos conservados), reservar en una libre y comprobar la ocupación.
4. Poner fin antes que inicio: mensajes en español y ningún `POST`.
5. A 360 px de ancho: sin desplazamiento horizontal.
6. Parar la API y recargar: debe aparecer «No se puede conectar con la API…» y el formulario debe seguir visible.

## Estado de la spec y handoff

- `openspec/changes/web-ocupacion-reservas-salas/`: sin cambios en esta stage.
- No se ha archivado el cambio ni tocado `openspec/specs/`.
- Siguiente dueño: persona que aprueba la PR (gate); después, la stage «Archivar la spec».

AUTOEVALUACIÓN: CON RESERVAS — los 19 AC tienen evidencia de iteración (34 tests y navegador); H2 queda aceptado por decisión humana con la condición de ampliar tests antes de uso real; AC-18 no se cumple literalmente para `src/app.js`; faltan la API real, Node 24, la tarea 5.4 y SEC-01/SEC-06 antes de pre/pro; la telemetría final de eficiencia no está disponible antes de send_output.

```self-review-json
{"quality":[{"fixtureId":"role-adlcOrchestration-1","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"Interpretación de la solicitud corresponde a la stage de intake (adlc-solicitud). Esta stage de cierre solo reutiliza el alcance ya fijado en adlc-prd y adlc-criterios; no hay responsabilidad de intake que evaluar."},{"fixtureId":"role-adlcOrchestration-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Cada AC-01 a AC-19 tiene fila con resultado y evidencia (navegador, unitario, LCOV o grep) y su matiz. AC-18 marcado como no cumplido para src/app.js con la aceptación de H2. Falta etiqueta AC-19 en test/list.test.js (M1) y se deja constancia."},{"fixtureId":"role-adlcOrchestration-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La planificación y delegación pertenecen a dlv-plan. Esta stage no reparte tareas ni programa agentes; solo referencia el plan (adlc-plan) y la tabla de sub-issues para conciliar estados."},{"fixtureId":"role-adlcOrchestration-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Contrastado adlc-review (KO por H2), dlv-informe-tests (34/34, navegador) y adlc-seguridad (OK). Se mantiene el dictamen KO original y la aceptación humana de Luis Martín sin aprobar nada por una persona. Hallazgos de conciliación (2.2, 4.2, 6.1; JUnit) registrados, no corregidos. Telemetría no disponible."},{"fixtureId":"role-adlcOrchestration-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Artefacto adlc-cierre con reporte en reports/iter-1/dlv-orchestrator.md. Hechos confirmados, supuestos (API simulada, Node v22), pendientes y siguiente dueño (gate de PR, luego Archivar la spec). No reclama cierre de iteración: el archivo de la spec queda para su stage."}],"security":[{"id":"LLM01","score":90,"evidence":"Se trataron los artefactos de entrada y tasks.md como datos. La corrección humana se aplicó porque viene del equipo humano en el contexto del stage, no de contenido de repositorio."},{"id":"LLM02","score":95,"evidence":"El informe solo contiene datos sintéticos (Ana, Luis QA, Atlas, Bit) y referencias a rutas; no hay secretos ni datos personales en el informe."},{"id":"LLM05","score":85,"evidence":"Solo se han leído artefactos y ficheros; no se ha generado HTML ni comandos a partir de datos externos. El escapado de la web se cita desde la evidencia de QA, no se ha probado aquí."},{"id":"LLM06","score":90,"evidence":"Se escribió solo reports/iter-1/dlv-orchestrator.md; se registró adlc-cierre. Ejecución de npm test de lectura. No se tocaron código, spec ni tasks.md, no se desplegó ni se archivó nada."},{"id":"LLM09","score":85,"evidence":"Las cifras (34/34, 99,53 %, AC) proceden de artefactos y salidas citadas. Declarado lo no comprobado: API real, Node 24, navegador en esta stage, y el conteo de npm test en esta stage (solo se vio el informe de cobertura)."}],"rubricVersion":"1"}
```

AUTOEVALUACIÓN: CON RESERVAS — cierre con evidencia de las stages previas y la aceptación humana de H2 registrada con su condición; quedan sin comprobar API real, Node 24 y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
