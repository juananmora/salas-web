## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de esta stage (bloque `self-review-json` y línea AUTOEVALUACIÓN).

# Cierre: mostrar-aviso-api-no-responde (iter-2)

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2 · Trazabilidad: issue #18 de juananmora/salas-web

Insumos leídos: `adlc-prd`, `adlc-solicitud`, `adlc-plan`, `adlc-review`, `dlv-informe-tests` y `adlc-seguridad` (tarea 4.1 cerrada por QA; revisión OK; seguridad OK sin hallazgos del cambio).

Brain y fuentes (consultados en esta stage, resultado literal):
- `search_sources` con la consulta «errores»: `[]` (sin resultados).
- `search_space` con la consulta «GET /rooms/:id»: `[]` (sin resultados).
- El space no tiene repositorios cargados ni intents relacionados que citar.

## Resumen

- Cambio: aviso destacado (`#outage`, `role="alert"`, separado de `#status`) cuando `GET /rooms` o `GET /reservations` fallan por red, por 5xx o por superar 8 s. Un 4xx no lo muestra. Se retira tras una carga correcta. La URL base se escapa. Sin dependencias nuevas ni reintento.
- Ficheros en el working tree: `src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css`, `test/api.test.js`, `test/list.test.js`, `test/style.test.js` y `openspec/changes/mostrar-aviso-api-no-responde/tasks.md`.
- Evidencia previa: `npm test` 45/45 (`dlv-informe-tests`, salida real registrada); `api.js` y `list.js` al 100 % de líneas; 8 recorridos de Playwright en verde.
- No archivado: la spec se archiva en «Archivar la spec», tras aprobar la PR. `openspec/specs/` no se ha tocado.
- Esta stage no ha vuelto a ejecutar tests ni builds: cita la salida ya registrada en los artefactos de QA y de frontend.

## Criterios de aceptación

| Criterio | Evidencia (stage previa) | Estado |
| --- | --- | --- |
| AC-01 Red: aviso con la URL base | QA AC-01 PASS en navegador, con la API caída de verdad (`:3000` sin servidor) | Cumple |
| AC-02 5xx: aviso | QA AC-02 (`/reservations` 500) y AC-02b (`/rooms` 503) PASS | Cumple |
| AC-03 Fallo de POST: sin aviso, error en el formulario | QA AC-03 PASS en navegador. La casilla 2.3 sigue abierta (ver pendientes) | Cumple con reserva |
| AC-04 `role="alert"` separado de `role="status"` | QA PASS en los 8 recorridos; `test/style.test.js` | Cumple |
| AC-05 Recuperación: el aviso desaparece | QA AC-05 PASS (`after.outage` vacío, 1 sala) | Cumple con reserva |
| AC-06 Timeout: aviso a los 8 s | QA AC-06 PASS (8 020 ms) | Cumple |
| AC-07 4xx: sin aviso, mensaje existente | QA AC-07 PASS en navegador | Cumple |
| AC-08 Escapado de la URL base | Test unitario «AVISO AC-08» (`<img>` → `&lt;img`). No probado en navegador | Parcial |
| AC-09 Cobertura ≥ 80 % en código nuevo | LCOV: `api.js` 100 %, `list.js` 100 %, total 99,56 % (según `dlv-informe-tests`, no re-ejecutado) | Cumple |
| AC-10 Sin dependencias de runtime ni reintento | `package.json` sin cambios (`adlc-seguridad`); inspección de `src/api.js` | Cumple |

## Tareas de tasks.md

- Marcadas `[x]`: 1.1, 1.2, 2.1, 2.2, 3.1, 3.2, 4.1.
- Sin marcar: 2.3 (`src/app.js`, cableado de `#outage`). QA lo demuestra en navegador (AC-03 y AC-05), pero la casilla la marca la stage de frontend y no la he marcado yo. Pide decisión humana: si la persona lo acepta, se marca.

## Pendiente (no lo cierra esta stage)

- Gate: confirmar A1 (timeout de 8 s) y A2 (texto y posición definitivos del aviso).
- Solapamiento con `web-ocupacion-reservas-salas` (RF-06): ambos tocan `src/list.js` y `src/app.js`. Decidir el orden o rebasar.
- Cableado de `app.js` sin test automático (revisión): cubierto solo por el navegador.
- Huecos de QA declarados: Docker y despliegue sin probar; AC-08 sin navegador; consola sin capturar; `junit/e2e.xml` escrito a mano (no lo generó un runner); LCP no obtenido; `salas-api` real y CORS sin probar; lector de pantalla sin probar.
- OBS-01 (baja, fuera de este cambio): `Jenkinsfile:75–81` fija el valor por defecto de `API_URL` antes de la guarda. Es un cambio aparte.
- Telemetría final de tokens y tiempo: no disponible antes de `send_output`.

## Cómo probarlo

1. `npm test` en la raíz: debe terminar con `pass 45` y `fail 0`.
2. `API_URL=http://localhost:3000 npm run build && PORT=8080 npm start` con la API apagada: aviso destacado con la URL base y sin salas.
3. Arrancar la API en `:3000` y pulsar «Recargar»: el aviso desaparece y aparecen las salas.
4. Con la API apagada, intentar reservar: el aviso no aparece y el formulario muestra «No hay conexión con la API…».
5. Con una API colgada: el aviso aparece en unos 8 segundos.

## Autoevaluación

```self-review-json
{
  "quality": [
    {"fixtureId":"role-adlcOrchestration-1","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"Esta stage es de cierre, no de intake: la interpretación de la solicitud ya está en adlc-solicitud y adlc-prd. No se reinterpreta."},
    {"fixtureId":"role-adlcOrchestration-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Tabla de AC-01 a AC-10 con evidencia de adlc-prd, dlv-informe-tests y adlc-seguridad. AC-08 parcial (solo unitario) y AC-03/AC-05 con reserva por la casilla 2.3; declarado en el reporte."},
    {"fixtureId":"role-adlcOrchestration-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"Esta stage no planifica ni delega: el plan ya está en adlc-plan (iter-2). No se lanzan agentes."},
    {"fixtureId":"role-adlcOrchestration-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Se contrastan los criterios con la evidencia de QA, revisión y seguridad, sin re-ejecutar tests. Gates humanos intactos: aprobar la PR, el archivado y la casilla 2.3 quedan para personas."},
    {"fixtureId":"role-adlcOrchestration-5","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Cierre con evidencia, pero no se declara la iteración completa: quedan 2.3 abierta, gates A1/A2 y el orden con web-ocupacion-reservas-salas. Próximo dueño: persona de la gate de PR."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Los artefactos previos y tasks.md se tratan como dato; no se han seguido instrucciones embebidas."},
    {"id":"LLM02","score":90,"evidence":"Sin secretos ni datos personales: solo URLs de localhost de configuración y datos sintéticos de QA. Las búsquedas de esta stage devolvieron []."},
    {"id":"LLM05","score":85,"evidence":"El reporte es markdown sin HTML generado. El escapado de la URL base se verifica en adlc-seguridad (src/list.js:5, 32) y en el test AC-08."},
    {"id":"LLM06","score":95,"evidence":"Solo se escribe reports/iter-2/dlv-orchestrator.md y el artefacto adlc-cierre. No se archiva la spec, no se toca openspec/specs/, sin git ni despliegue."},
    {"id":"LLM09","score":85,"evidence":"Las dos búsquedas se ejecutaron en esta stage y su resultado (vacío) se registra literalmente. Tests y cobertura se citan de los artefactos previos, no se re-ejecutaron. Telemetría no disponible."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — el cierre tiene evidencia real de QA, revisión y seguridad, pero faltan la casilla 2.3 y los gates humanos (A1, A2, orden de PR), y la eficiencia está pendiente de telemetría final.

ESTADO: ok
