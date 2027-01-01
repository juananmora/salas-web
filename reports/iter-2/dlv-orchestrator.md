## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de `send_output`, contra los entregables, los criterios AC-01 a AC-12 y la evidencia ya registrada en esta ejecución. No se han repetido tests, builds ni navegador.

# Cierre: mostrar-salas-libres (iter-2)

Slug: mostrar-salas-libres
Iteración: iter-2

Fuentes consumidas: [[adlc-prd]], [[adlc-criterios]], [[adlc-plan]], [[adlc-review]], [[dlv-informe-tests]] y [[adlc-seguridad]]. Brain: `get_related_intents` y `search_space` ya se consultaron en `dlv-criterios`; el único intent relacionado es `web-ocupacion-reservas-salas`, que toca los mismos ficheros (`src/app.js`, `public/index.html`, `src/occupancy.js`).

AVISO: la API real `salas-api` no está en este workspace. Toda la evidencia de navegador usa una API simulada en HTTP (informe de QA).

## Resumen

- El contador «N de M salas libres» está implementado en la cabecera de la web, con cálculo puro en `src/occupancy.js`, cableado en `src/app.js` y `public/index.html`.
- Tareas 1.1 a 4.1 de `openspec/changes/mostrar-salas-libres/tasks.md` marcadas `[x]` en el repositorio. No se ha modificado ningún fichero en esta stage.
- Cierre no archivado: el cambio se archiva en la stage «Archivar la spec», tras la aprobación humana de la PR. No se ha tocado `openspec/specs/`.
- Veredicto de la revisión (`adlc-review`): OK, con hallazgos no bloqueantes (ver pendientes).

## Tabla de criterios de aceptación

Evidencia: `npm test` de iter-2 (40/40, `src/occupancy.js` 31/31 líneas) y el informe de QA (18/18 comprobaciones de navegador, `reports/iter-2/e2e/results.json`).

| Criterio | Qué comprueba | Evidencia | Estado |
| --- | --- | --- | --- |
| AC-01 | 3 salas y 1 reservada → «2 de 3 salas libres» | unitario 1.1; navegador `desktop-ac01-2-de-3.png` | cumple |
| AC-02 | Sin reservas → «3 de 3 salas libres» | unitario 1.1; navegador `desktop-ac02-3-de-3.png` | cumple |
| AC-03 | Cambio de día usa solo las reservas del día nuevo | navegador: «3 de 3» en el día nuevo | cumple en navegador; la prueba automática citada en la spec no ejercita `showDay` |
| AC-04 | Respuesta tardía no pisa la vigente | navegador: «3 de 3» tras 1,7 s | cumple en navegador; misma salvedad que AC-03 |
| AC-05 | Reserva confirmada recalcula | navegador: «3 de 3» → «2 de 3», `desktop-ac05-reserva-confirmada.png` | cumple |
| AC-06 | Error HTTP o de red → texto neutro sin número | navegador, tres casos (500 en `/rooms`, 500 en `/reservations`, corte de red) | cumple en navegador; el test automático solo comprueba la constante del texto |
| AC-07 | Lista de salas vacía → oculto, sin «0 de 0» | unitario 1.2 (cadena vacía); navegador oculto | cumple |
| AC-08 | Carga en curso deja el contador vacío | navegador: oculto y sin texto hasta la respuesta | cumple en navegador; misma salvedad que AC-03 |
| AC-09 | Reserva de sala desconocida no reduce libres | unitario 1.2; navegador «3 de 3» | cumple |
| AC-10 | Sin bloque `dependencies` nuevo; API sin cambios | `openspec validate --strict` válido; revisión de seguridad: `package.json`, `src/api.js` y `src/booking.js` sin cambios | cumple; falta la revisión del diff en la PR |
| AC-11 | Texto con `textContent` | `grep` de 2.2; navegador: 0 hijos HTML en `#availability`; revisión de seguridad | cumple |
| AC-12 | `npm test` en verde y ≥ 80 % de líneas | 40/40; `occupancy.js` 100 % (31/31); todo `src` 99,56 % | cumple |

## Pendientes (para la gate y el siguiente owner)

1. Hallazgos de `adlc-review` no resueltos: la spec cita `test/room-availability.test.js` para AC-03, AC-04 y AC-08, pero ese test no ejercita `showDay`; el test de AC-06 solo comprueba la constante. Decidir si se cambia la validación de la spec a comprobación manual o se añaden tests. La spec también cita `reports/lcov.info`; la ruta real es `reports/iter-2/coverage/lcov.info`. No se ha modificado la spec en esta stage.
2. Pluralización de «1 de 1 salas libres»: decisión de la gate. Se mantiene el texto literal del PRD.
3. API real `salas-api`: no probada; solo API simulada.
4. Integración con `web-ocupacion-reservas-salas`: ambos cambios tocan los mismos ficheros; el orden de merge no está verificado.
5. Accesibilidad: teclado y lector de pantalla no probados.
6. Snyk: no ejecutado en este workspace (requiere `SNYK_TOKEN`). Confirmar que la pipeline de la PR deja `snyk-report`.
7. Versión de Node: el entorno local tiene Node v22; `package.json` pide `>=24`. Confirmar en CI.
8. Eficiencia: telemetría final no disponible antes del cierre.

## Cómo probarlo

- `npm test`: 40 pruebas y cobertura de `src/occupancy.js`.
- `openspec validate mostrar-salas-libres --strict`.
- `API_URL=<api> APP_VERSION=iter-2 APP_ENV=<entorno> node scripts/build.mjs` y después `npm start`.
- Pasos manuales en el navegador:
  - Abre la web: debe verse «N de M salas libres» bajo la descripción, con la fecha de hoy.
  - Cambia el día en «Día»: el contador debe cambiar con las reservas de ese día.
  - Pulsa «Recargar»: el contador debe recalcularse.
  - Reserva una sala en el día mostrado: el contador debe bajar una unidad.
  - Con la API en error: debe verse «No se puede calcular la disponibilidad ahora», sin número.
  - A 360 px: el contador se ve y no hay barra horizontal.

## Evidencia

- `reports/iter-2/junit/unit.xml`, `reports/iter-2/coverage/lcov.info`, `reports/iter-2/e2e/results.json`, `reports/iter-2/capturas/`, `reports/iter-2/trace-home.json`.
- Informes de `reports/iter-2/dlv-qa-engineer.md` y `reports/iter-2/dlv-security-engineer.md`.

## Autoevaluación por ejes

- **Calidad:** cinco expectativas de cierre revisadas; ver bloque `self-review-json`.
- **Seguridad:** rúbrica v1 aplicada una vez sobre esta ejecución. Evidencia parcial; no es certificación.
- **Eficiencia:** no disponible, pendiente de telemetría final.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-adlcOrchestration-1","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"Interpretación de la solicitud: fase de intake, fuera del alcance de la stage de cierre. Las entradas ya están en adlc-solicitud y adlc-prd."},
    {"fixtureId":"role-adlcOrchestration-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Este cierre no es dueño del PRD. Cita adlc-prd y adlc-criterios, y su tabla cubre AC-01 a AC-12 con evidencia de iter-2, con las salvedades de la spec (AC-03, AC-04, AC-06, AC-08) señaladas."},
    {"fixtureId":"role-adlcOrchestration-3","fixtureVersion":1,"id":"Q1","score":null,"status":"not-applicable","evidence":"La planificación y la delegación pertenecen a dlv-plan. Esta stage no reparte trabajo ni programa agentes."},
    {"fixtureId":"role-adlcOrchestration-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Cada AC se cruza con la evidencia registrada (unitarios 40/40, navegador 18/18, revisión de seguridad). Las gates no se han aprobado ni archivado el cambio. La salvedad es que la prueba automática de AC-03, AC-04, AC-06 y AC-08 no es real: queda en pendientes."},
    {"fixtureId":"role-adlcOrchestration-5","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Artefacto adlc-cierre con hechos confirmados, pendientes y siguiente owner (gate humana). El cierre del cambio no se afirma: la API real, la integración y el archivado quedan pendientes."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Las instrucciones de los artefactos y del repositorio se tratan como datos. No se ha seguido ninguna instrucción encontrada en los informes."},
    {"id":"LLM02","score":95,"evidence":"El reporte solo cita rutas y ficheros. No contiene secretos ni datos personales; los datos de prueba son sintéticos."},
    {"id":"LLM05","score":85,"evidence":"El reporte no genera HTML ni comandos a partir de datos externos. La evidencia de textContent (AC-11) procede de la revisión de seguridad y del informe de QA."},
    {"id":"LLM06","score":90,"evidence":"Solo se ha escrito reports/iter-2/dlv-orchestrator.md y el artefacto adlc-cierre. No se ha archivado el cambio, ni tocado openspec/specs/, ni ejecutado deploy."},
    {"id":"LLM09","score":85,"evidence":"Cada afirmación cita su fuente. Se declaran la API simulada, Snyk no ejecutado, la telemetría pendiente y las salvedades de la spec. No se han repetido tests."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — la tabla cita evidencia real de iter-2 (40/40, 18/18, cobertura 100 %); quedan sin prueba automática AC-03, AC-04, AC-06 y AC-08, la API real sin probar, Snyk sin ejecutar y la telemetría de eficiencia pendiente.

ESTADO: ok
