## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los artefactos de entrada (`adlc-prd`, `adlc-review`, `dlv-informe-tests`, `adlc-seguridad`) y el estado del working tree. No se han ejecutado tests, builds ni despliegues.

# Cierre · web-ocupacion-reservas-salas (iter-1)

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

## Resumen

- Portal estático (HTML, CSS y módulos ES, sin dependencias de runtime) que lista las salas desde `GET /rooms`, muestra la ocupación del día desde `GET /reservations?date=` y reserva con `POST /reservations`. Origen: `adlc-solicitud`; requisitos en `adlc-prd` (RF-01 a RF-06, RNF-01 a RNF-05).
- Tests: `npm test` con 34 pasan y 0 fallan (salida real de QA en `dlv-informe-tests`). Cobertura de líneas: `api.js` 100 %, `booking.js` 98,72 %, `list.js` 100 %, `occupancy.js` 100 %, `serve.js` 100 %. `src/app.js` no aparece en el LCOV.
- La revisión independiente (`adlc-review`) dio **KO** por H2: la lógica nueva de `src/app.js` no tiene test unitario.

## Decisión humana sobre H2

Corrección del equipo (Luis Martín): **H2 se acepta.** Es cobertura de `src/app.js`, que solo cablea el DOM, y no tiene efecto en el despliegue. Queda anotado como riesgo aceptado y no bloquea la PR.

Consecuencias, que quedan registradas:
- AC-04, AC-11 y AC-13 se verifican en navegador, no en `npm test`. Es la verificación manual de la tarea 3.4 y de la 4.2.
- La cobertura de AC-18 se cumple sobre los módulos de lógica; `src/app.js` queda fuera del umbral del LCOV.
- No se ha cambiado código por H2. La revisión sigue dando KO en su texto original; la decisión de aceptar H2 la toma una persona en la gate.

## Criterios de aceptación

Evidencia tomada de `dlv-informe-tests` (QA, iter-1). Todo lo listado ahí se ejecutó en esta iteración.

| AC | Resultado | Evidencia |
| --- | --- | --- |
| AC-01 | Cumple | Navegador: «2 salas el 2027-01-01.»; unit `AC-01` |
| AC-02 | Cumple | Navegador `mode=empty`; unit `AC-02` |
| AC-03 | Cumple | Navegador: franjas y reservante; Bit «Libre todo el día» |
| AC-04 | Cumple (H2 aceptado) | Navegador: cambio de día; unit `AC-04` y `requestGate` |
| AC-05 | Cumple | Navegador con API parada: mensaje de conexión, formulario visible |
| AC-06 | Cumple | Navegador `mode=day500`: sin ocupación falsa |
| AC-07 | Cumple | 360 px: `scrollWidth` 360 = `clientWidth` 360 |
| AC-08 | Cumple | `apiUrl` del build; `GET /api/rooms` → 404 |
| AC-09 | Cumple | «Ana <b>x</b>» como texto; unit `AC-09` |
| AC-10 | Cumple (solo unitario) | Unit `AC-10`; no reproducido en navegador |
| AC-11 | Cumple (H2 aceptado) | Navegador: 201 confirma y recarga la ocupación |
| AC-12 | Cumple (unitario para el cuerpo) | Unit `AC-12`; el cuerpo no se inspeccionó en navegador |
| AC-13 | Cumple (H2 aceptado) | Navegador: 409 con aviso y datos conservados |
| AC-14 | Cumple | Navegador: validación en cliente, sin `POST` nuevo |
| AC-15 | Cumple (solo unitario) | Unit `AC-15` |
| AC-16 | Cumple (solo unitario) | Unit `AC-16` |
| AC-17 | Cumple | `package.json` sin bloque `dependencies` |
| AC-18 | Cumple con matiz (H2 aceptado) | 34/34; `src/app.js` fuera del LCOV |
| AC-19 | Cumple | Navegador y unit `test/list.test.js` |

`openspec validate web-ocupacion-reservas-salas --strict` → «is valid» (`dlv-informe-tests`).

## Pendiente (no bloquea la PR, salvo lo indicado)

- **Antes de pre o pro (SEC-01, SEC-06):** cabeceras de seguridad en `src/serve.js` y el `EISDIR` que tumba el proceso al pedir un directorio. Hoy no es alcanzable con el build actual.
- **Tarea 5.4 (sin marcar):** `API_URL` por entorno en `deploy/kubernetes.yaml` y `Jenkinsfile`. La URL pública de dev, pre y pro la define quien configura los jobs. Es el único punto de despliegue abierto. SEC-07 (validar `API_URL` antes del `sed`) es endurecimiento de esa misma tarea.
- **Archivo del cambio:** `openspec/specs/list-page/spec.md` aún dice `GET /api/rooms`. Se archiva en la stage «Archivar la spec», después de la aprobación de la PR.
- **Sin probar aquí:** API real (CORS, 400 y 404 reales), Node 24 (el proyecto exige `>=24`; aquí se usó v22.24.0), Docker, despliegue, y AC-10, AC-15 y AC-16 en navegador.
- **Rendimiento:** medido solo en local con la API simulada. Conviene repetir la medida contra la API del entorno.
- **Menores:** favicon 404 (F-01); contadores de JUnit (F-02); `reports/lcov.info` se genera con `npm test`.
- **Seguridad:** SEC-04 (sin autenticación) es riesgo aceptado por el intent. SEC-02 (longitud de `reservedBy`) es opcional. SEC-05 (pipelines) queda fuera de alcance.

## Cómo probarlo

1. `npm test` (34 tests).
2. `API_URL=http://localhost:3000 npm run build && npm start`, y abrir `http://localhost:8080`.
3. Con la API de `localhost:3000` (o la del entorno): cambiar de día, reservar en una franja ocupada (debe salir el aviso de hora ocupada con los datos conservados), reservar en una libre y comprobar la ocupación.
4. Poner fin antes que inicio: mensajes en español y ningún `POST`.
5. A 360 px de ancho: sin desplazamiento horizontal.
6. Parar la API y recargar: debe aparecer «No se puede conectar con la API…» y el formulario debe seguir visible.

## Estado de la spec

- `openspec/changes/web-ocupacion-reservas-salas/`: sin cambios en esta stage. Tarea 6.1 marcada en `tasks.md` por QA; tarea 5.4 sin marcar.
- No se ha archivado el cambio ni tocado `openspec/specs/`.

AUTOEVALUACIÓN: CON RESERVAS — los 19 AC tienen evidencia de iteración (34 tests y navegador), H2 queda aceptado por decisión humana; faltan la API real, Node 24, la tarea 5.4 (URL por entorno), SEC-01 y SEC-06 antes de pre/pro, y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
