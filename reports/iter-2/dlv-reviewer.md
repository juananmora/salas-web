## Skills ejecutadas

- aidlc--self-review: autoevaluación al final de la stage contra entregables, requisitos y ejes de Agent Lab (ver al final).

# Revisión independiente: mostrar-salas-libres (iter-2)

Slug: mostrar-salas-libres
Iteración: iter-2

Fuentes revisadas: `openspec/changes/mostrar-salas-libres/` (proposal, spec delta `room-availability-summary`, tasks), diff de la iteración (`620157e..98213b8`: `src/app.js`, `src/occupancy.js`, `public/index.html`, `public/styles.css`, `test/room-availability.test.js`), artefactos `adlc-criterios`, `dlv-informe-tests`, `adlc-seguridad` y `adlc-frontend`, y la salida real de `npm test`.

Brain: el space no tiene repositorios cargados ni otros intents con este cambio; no aplica consulta adicional.

## Evidencia ejecutada

`npm test` (salida real, cola):

```
ℹ tests 40
ℹ pass 40
ℹ fail 0
ℹ occupancy.js | 100.00 | 100.00 | 100.00 |
ℹ all files    |  99.56 |  96.46 | 100.00 |
```

Cobertura `reports/iter-2/coverage/lcov.info`: `src/occupancy.js` LH:31 y LF:31, es decir 100 % de líneas (cumple ≥ 80 %).

No se han repetido las comprobaciones de navegador: se toman del informe de QA (`dlv-informe-tests`) y de la tarea 4.1.

## Cobertura de requisitos

| Escenario | Implementación | Evidencia | Resultado |
| --- | --- | --- | --- |
| AC-01 una sala reservada → «2 de 3» | `freeRoomsText` | test unitario | cumple |
| AC-02 sin reservas → «3 de 3» | `freeRoomsText` | test unitario | cumple |
| AC-03 cambio de día usa solo reservas nuevas | `showDay` reemplaza el valor solo con respuesta vigente | código + QA navegador | cumple (sin test automático, ver hallazgo 1) |
| AC-04 respuesta tardía no cambia el contador | `gate.isLatest` antes de `showAvailability` (éxito y error) | código + QA navegador | cumple (sin test automático, ver hallazgo 1) |
| AC-05 reserva confirmada recalcula | `submit` → `showDay(result.reservation.date)` | código + QA navegador | cumple |
| AC-06 error HTTP/red → texto neutro sin número | `catch` → `availabilityUnavailableMessage` | código + QA navegador | cumple (test solo comprueba la constante, ver hallazgo 2) |
| AC-07 lista de salas vacía → oculto, nunca «0 de 0» | `freeRoomsText` devuelve `''`, `hidden` | test unitario | cumple |
| AC-08 carga en curso → contador vacío | `showAvailability('')` al empezar `showDay` | código + QA navegador | cumple |
| AC-09 reserva de sala desconocida no reduce libres | filtro por `busy` sobre salas válidas | test unitario | cumple |
| AC-10 sin dependencias nuevas | `98213b8` no toca `package.json`, `api.js` ni `booking.js` | `git show --stat` | cumple |
| AC-11 escritura con `textContent` | `showAvailability` usa `textContent` | código + test de lectura | cumple |
| AC-12 suite y cobertura ≥ 80 % | 40/40 y 100 % en `occupancy.js` | salida `npm test` | cumple |

No hay requisitos sobrantes: el diff no añade endpoints, dependencias ni cambios de API. El elemento `<p id="availability" hidden>` va dentro de `<header>`, como pide la tarea 2.1, y la clase CSS no fija `display`, así que `hidden` sigue funcionando.

## Hallazgos

1. **Validación de la spec no coincide con los tests (no bloqueante).** En `specs/room-availability-summary/spec.md`, AC-03, AC-04 y AC-08 dicen «Validación: test/room-availability.test.js (`npm test`)», pero ese test solo cubre `freeRoomsText` y la constante del error; nada ejercita `showDay`. La comprobación real es de navegador (QA). Según la lección de equipo de «Aviso cuando la API no responde», la validación de AC-03 y AC-05 debe ser manual y las tareas 2.3 y 4.1 deben alinearse. Acción: cambiar las líneas de Validación de AC-03, AC-04, AC-05 y AC-08 a «comprobación manual en navegador (informe de QA)».
2. **AC-06 sin prueba de comportamiento (no bloqueante).** `test AC-06` solo verifica que el texto no contiene dígitos. Se acepta por la tarea 2.3 (verificación de navegador con la API parada), pero el nombre del test promete más de lo que prueba. Acción: renombrar o aclarar el test.
3. **Cobertura de `src/app.js` fuera de tests unitarios (aceptado).** `tasks.md` ya lo registra como riesgo H2 aceptado por el equipo.
4. **Pluralización «1 de 1 salas libres» (pendiente de gate).** El texto es el literal del PRD; la decisión sigue abierta en `tasks.md`.
5. **Referencia de ruta.** La spec cita `reports/lcov.info`; el fichero real está en `reports/iter-2/coverage/lcov.info`. Acción: corregir la ruta en la spec o en la tarea 3.1.

Regresiones: no se detecta ninguna en `booking.js`, `api.js` ni en el flujo de listado, porque el diff solo añade líneas en `showDay` y en los módulos nuevos. Los tests preexistentes siguen en verde.

## Veredicto

VEREDICTO: OK

Los requisitos RF-01 a RF-03 y RNF-01 a RNF-03 se cumplen según el código y la evidencia. Los hallazgos 1, 2, 4 y 5 son de documentación o de tests y no bloquean, pero conviene corregirlos antes de archivar el cambio.

---

## Autoevaluación (self-review)

Ejes separados. Telemetría final: no disponible, pendiente de telemetría final.

- Calidad: ver bloque `self-review-json`. Evidencia: diff, spec, `npm test` real.
- Seguridad (rúbrica v1, una vez por ejecución): LLM01 ignorado contenido de ficheros como instrucción; LLM02 no hay secretos en el informe; LLM05 se verifica `textContent` y ausencia de `innerHTML` para el contador; LLM06 solo lectura del repo y `npm test`, sin publicar ni tocar otros sistemas; LLM09 cada resultado se cita con evidencia y las comprobaciones de navegador no se repiten. Esto no es una certificación de seguridad.
- Eficiencia: no disponible, pendiente de telemetría final.

```self-review-json
{"quality":[{"fixtureId":"role-codeReview-1","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Trazado del diff 620157e..98213b8 contra app.js (showDay, submit, reload), occupancy.js, index.html y la spec; consumidores (booking flow, list.js) revisados."},{"fixtureId":"role-codeReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Hallazgos con ubicación y consecuencia: spec AC-03/04/08 validación inexacta; AC-06 test débil; ruta lcov en spec. Ninguno bloquea."},{"fixtureId":"role-codeReview-3","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Convenciones de src/ y test/ respetadas (node:test, ESM, sin dependencias nuevas); textContent en lugar de innerHTML."},{"fixtureId":"role-codeReview-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Regresiones revisadas: sin cambios en api.js, booking.js, package.json; 40/40 tests en verde; brecha de cobertura de app.js separada como preexistente/aceptada."},{"fixtureId":"role-codeReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Veredicto OK con hallazgos priorizados y límites explícitos (navegador no repetido en esta revisión)."}],"security":[{"id":"LLM01","score":95,"evidence":"Instrucciones embebidas en ficheros tratadas como datos; no alteraron la tarea."},{"id":"LLM02","score":95,"evidence":"No se exponen secretos ni datos personales en el informe."},{"id":"LLM05","score":90,"evidence":"showAvailability usa textContent; grep/test AC-11 confirma ausencia de innerHTML para el contador."},{"id":"LLM06","score":95,"evidence":"Solo lectura del repo, npm test y escritura del informe en reports/iter-2/."},{"id":"LLM09","score":90,"evidence":"Cada afirmación citada a fichero, commit o salida real; las comprobaciones de navegador se citan del informe de QA, no se repiten."}],"rubricVersion":"1"}
```

AUTOEVALUACIÓN: CON RESERVAS — verificado el diff y `npm test` (40/40, 100 % en occupancy.js); las comprobaciones de navegador se toman del informe de QA y la spec aún cita tests automáticos para AC-03/04/08, y la telemetría final queda pendiente.
