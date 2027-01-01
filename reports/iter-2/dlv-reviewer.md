## Skills ejecutadas

- aidlc--self-review (autoevaluación antes de entregar, con los ejes de Agent Lab).

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2

## Consultas a Brain

- `search_sources` con «errores»: sin resultados.
- `search_space` con «GET /rooms/:id»: sin resultados.
- `get_related_intents`: no consultado en esta stage (el space no tiene repositorios cargados).

## Alcance revisado

Diff contra la base `87fe8d5` (`origin/main`): `src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css`, `test/api.test.js`, `test/list.test.js`, `test/style.test.js` y `openspec/changes/mostrar-aviso-api-no-responde/`.

Consumidores revisados: `showDay` (único llamador de `outageNotice`), `submitBooking` (no toca `#outage`), `createApi` (todas las peticiones pasan por `request`).

## Evidencia ejecutada

`npm test` (salida final):

```
ℹ tests 45
ℹ pass 45
ℹ fail 0
ℹ api.js | 100.00 | 100.00 | 100.00 |
ℹ list.js | 100.00 | 100.00 | 100.00 |
ℹ booking.js | 98.72 | 91.67 | 100.00 | 52
```

No he podido comprobar en navegador el escenario E2E (tarea 4.1): solo he revisado su registro en el informe de QA.

## Cumplimiento de la spec

| Requisito | Escenario | Estado | Evidencia |
| --- | --- | --- | --- |
| RF-01 | AC-01 red | cumple | `api.test.js` red; `list.test.js` «AVISO AC-01» |
| RF-01 | AC-02 5xx | cumple | `api.test.js` «AVISO AC-02»; `outageNotice` con `status >= 500` |
| RF-01 | AC-03 POST no muestra aviso | **no cumple con la validación de la spec** | `app.js` no llama a `outageNotice` en `submitBooking` (correcto por inspección), pero no hay test `npm test` que lo compruebe. La spec indica `test/list.test.js` o `test/room-booking.test.js`; ninguno lo contiene. |
| RF-02 | AC-04 role alert | cumple | `test/style.test.js` «AVISO AC-04» |
| RF-02 | AC-05 retirada al recuperarse | **no cumple con la validación de la spec** | `app.js` vacía `#outage` tras una carga correcta (correcto por inspección), pero la spec pide `test/list.test.js` y no existe ese test. La tarea 2.3 lo deja solo para el navegador. |
| RF-03 | AC-06 timeout 8 s | cumple | `api.test.js` «AVISO AC-06» (3 casos con temporizador simulado) |
| RF-04 | AC-07 4xx | cumple | `api.test.js` y `list.test.js` «AVISO AC-07» |
| RNF-01 | AC-08 escapado | cumple | `escapeHtml(apiUrl)`; `list.test.js` «AVISO AC-08» |
| RNF-02 | AC-09 cobertura ≥ 80 % | cumple | `api.js` y `list.js` al 100 % de líneas |
| RNF-03 | AC-10 sin deps ni reintento | cumple | `package.json` sin bloque `dependencies`; `src/api.js` sin bucle de reintento |

## Hallazgos

1. **AC-03 sin test (media).** Dónde: spec `RF-01` AC-03 y `test/list.test.js`/`test/room-booking.test.js`. Disparador: un cambio futuro en `submitBooking` que llame a `outageNotice` no rompería ningún test. Consecuencia: el requisito de que un fallo de POST no muestre el aviso queda sin protección automática. Cambio pedido: añadir un test que compruebe que el aviso no aparece tras un fallo de POST, o extraer esa decisión a una función pura y probarla; alternativa: cambiar la validación de AC-03 en la spec a «navegador».
2. **AC-05 sin test (media).** Dónde: spec `RF-02` AC-05 y `test/list.test.js`. Consecuencia: la retirada del aviso al recuperarse solo está garantizada por inspección de `app.js`. Cambio pedido: igual que en el hallazgo 1 (test de la función que decide el contenido de `#outage` o cambio de la validación en la spec).
3. **Tareas 2.3 y 4.1 (baja).** La tarea 2.3 deja la verificación de AC-03 y AC-05 al navegador, lo que contradice la validación de la spec. Ajustar la spec o la tarea para que coincidan.
4. **Sin regresiones encontradas.** `request` conserva las clasificaciones existentes (`network`, `http`, `invalid`); el timer se limpia en `finally`; el `signal` nuevo no se usa en `POST` de forma que cambie su comportamiento (falla con `network`, como antes).
5. **Observación menor (no bloquea).** `{ ...init, signal }` sobrescribe un `signal` que llegue en `init`. Hoy ningún llamador lo pasa.

## Limitaciones

- No he ejecutado la aplicación en navegador ni he revisado las capturas de `reports/iter-2/capturas/`.
- Brain no devolvió contexto relevante.
- Telemetría final de tokens y tiempo: pendiente.

## Veredicto

Revisión independiente del cambio contra la spec `mostrar-aviso-api-no-responde` (iter-2).

VEREDICTO: KO

Motivo: la implementación cumple el comportamiento, pero dos escenarios (AC-03 y AC-05) no tienen la verificación automática que la spec declara en `npm test`.
