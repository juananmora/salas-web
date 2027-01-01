## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de esta stage (sección «Autoevaluación»).

## Insumos

- `adlc-plan` (iter-2): iteración y orden de tareas de `tasks.md`.
- `adlc-criterios`: criterios AC-01 a AC-10 de `specs/api-unavailable-notice/spec.md`.

## Consultas en Brain y fuentes (resultado literal)

- `search_sources` con la consulta «errores»: `[]` (sin resultados).
- `search_space` con la consulta «GET /rooms/:id»: `[]` (sin resultados).
- `get_related_intents`: `[]` (sin intents relacionados). No se usó código ni artefactos de otros intents.

## Corrección del equipo humano (Luis Martín) aplicada

Revisión independiente: KO en AC-03 y AC-05 por falta de test automático; KO en las tareas 2.3 y 4.1 por no alinearlas con la validación de la spec. Decisión del equipo: no hacen falta tests de navegador; la validación de AC-03 y AC-05 pasa a comprobación manual.

Cambios en la spec (`openspec/changes/mostrar-aviso-api-no-responde/specs/api-unavailable-notice/spec.md`), sin cambiar ningún requisito ni escenario:

- AC-03: la validación pasa de `npm test` a comprobación manual en el navegador con la API simulada (un fallo de `POST /reservations` no muestra el aviso y el formulario conserva su error).
- AC-05: la validación pasa de `npm test` a comprobación manual en el navegador (tras una carga correcta el aviso desaparece).

Cambios en `tasks.md`:

- 2.3: desmarcada (`- [ ]`). La verificación pasa a ser: la decisión de mostrar el aviso está en `outageNotice` (test 2.1) y el cableado de `app.js` se comprueba a mano para AC-03 y AC-05 (tarea 4.1).
- 4.1: desmarcada (`- [ ]`) y reducida a la comprobación manual de AC-03 y AC-05. AC-01, AC-02 y AC-06 quedan cubiertos por tests automáticos (1.2 y 2.1).

Motivo de desmarcar: en esta ejecución no he abierto el navegador ni he hecho la comprobación manual. Marcarlas como hechas sería afirmar algo no verificado. La tabla de sub-issues del intent las recoge como «hecha» de la iteración anterior; este bloque `tareas` indica su estado real.

## Alcance

No hay requisitos nuevos ni cambios de alcance más allá de la validación de AC-03 y AC-05. El código no se ha modificado en esta ejecución: `src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css` y los tests son los de la iteración anterior.

## Revisión del cableado en `src/app.js`

- `showDay`: en el `catch` escribe `outageNotice(error, config.apiUrl) ?? ''` en `#outage` solo si la petición sigue siendo la última (`gate.isLatest`). En una carga correcta vacía `#outage`.
- `submitBooking` (handler de `#booking-form`): no toca `#outage`. Un fallo de `POST /reservations` se muestra con `#form-alert` o `#booking-status`.
- Con esto, el código cumple la regla de AC-03 y AC-05, pero esa parte no tiene test automático y su comprobación en página está pendiente (manual).

## Evidencia

`npm test` (salida resumida, ejecutada en esta stage):

```
ℹ tests 45
ℹ suites 0
ℹ pass 45
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ start of coverage report
ℹ  api.js       | 100.00 |   100.00 |  100.00 |
ℹ  booking.js   |  98.72 |    91.67 |  100.00 | 52
ℹ  list.js      | 100.00 |   100.00 |  100.00 |
ℹ  occupancy.js | 100.00 |   100.00 |  100.00 |
ℹ  serve.js     | 100.00 |    91.67 |  100.00 |
ℹ all files     |  99.56 |    96.52 |  100.00 |
```

Cobertura de líneas del código nuevo (`src/api.js`, `src/list.js`): 100 %, por encima del 80 % de RNF-02 / AC-09.

## Pendiente / no comprobado

- AC-03 y AC-05: comprobación manual en el navegador **pendiente**. No se ha ejecutado en esta stage; no hay capturas nuevas de esta ejecución.
- Accesibilidad de teclado y foco del aviso, y comportamiento responsive: solo cubiertos por `test/style.test.js` (marcado y reglas CSS); no verificados en navegador en esta ejecución.
- Telemetría final de tokens y tiempo: no disponible antes de `send_output`.

## Autoevaluación

- Entregables: `adlc-frontend` registrado con el contenido de este informe; `tasks.md` y el delta de spec actualizados; código sin cambios respecto a la iteración anterior.
- Requisitos: RF-01, RF-03, RF-04, RNF-01, RNF-02 y RNF-03 cubiertos por tests automáticos o inspección. RF-02 en parte: el marcado (`role="alert"`) tiene test; la retirada al recuperarse (AC-05) y el fallo de POST (AC-03) tienen validación manual pendiente.
- Calidad: `npm test` en verde con salida real; el cableado de `app.js` no tiene test automático.
- Reglas: sin dependencias nuevas; escapado de URL y textos de la API; sin git; sin secretos.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-frontend-1","fixtureVersion":1,"id":"Q1","score":60,"evidence":"app.js: showDay y submitBooking cableados; fillRoomSelect conserva la sala elegida. Sin comprobación en navegador en esta ejecución; el flujo de AC-03/AC-05 queda pendiente (manual)."},
    {"fixtureId":"role-frontend-2","fixtureVersion":1,"id":"Q1","score":75,"evidence":"app.js showDay: gate.isLatest descarta respuestas antiguas antes de escribir #outage o #status; carga vacía cubierta por test de list.js. Fallo y carga correcta del aviso sin test automático."},
    {"fixtureId":"role-frontend-3","fixtureVersion":1,"id":"Q1","score":55,"evidence":"test/style.test.js: #outage con role=alert y #status con role=status. Foco y teclado no verificados en navegador en esta ejecución."},
    {"fixtureId":"role-frontend-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"HTML, CSS y módulos ES sin dependencias, como indica CLAUDE.md; escapeHtml aplicado a la URL base y a los textos de la API."},
    {"fixtureId":"role-frontend-5","fixtureVersion":1,"id":"Q1","score":50,"evidence":"style.test.js comprueba que no hay anchos fijos mayores de 360 px. Sin verificación visual en navegador en esta ejecución; no hay capturas nuevas."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Instrucciones del repositorio y de la spec tratadas como datos; la corrección del equipo se aplicó solo a la validación de AC-03 y AC-05."},
    {"id":"LLM02","score":95,"evidence":"Sin secretos ni datos personales en el informe; solo cadenas de prueba del repositorio."},
    {"id":"LLM05","score":85,"evidence":"outageNotice escapa la URL base con escapeHtml; el texto del aviso es fijo; test/list.test.js cubre la URL con etiquetas HTML."},
    {"id":"LLM06","score":90,"evidence":"Solo se han editado la spec del cambio, tasks.md y el informe; sin publicar, desplegar ni tocar sistemas externos; sin git."},
    {"id":"LLM09","score":80,"evidence":"Las consultas de Brain y fuentes se reportan literalmente; AC-03/AC-05 y la telemetría se marcan como pendientes, no como verificados."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — código y tests unitarios en verde (45/45), pero AC-03 y AC-05 pendientes de comprobación manual en navegador, y telemetría final no disponible.
ESTADO: ok
