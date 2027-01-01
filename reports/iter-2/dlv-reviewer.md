## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de esta stage (bloque `self-review-json` y línea AUTOEVALUACIÓN).

# Revisión independiente

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2 · Trazabilidad: issue #18 de juananmora/salas-web

## Veredicto

VEREDICTO: OK

## Alcance revisado

Diff del intent frente a la base (`9ec807a^`..HEAD): `src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css`, `test/api.test.js`, `test/list.test.js`, `test/style.test.js`, y la spec `openspec/changes/mostrar-aviso-api-no-responde/specs/api-unavailable-notice/spec.md` con `tasks.md`. Insumos: `adlc-criterios`, `dlv-informe-tests`, `adlc-seguridad`, `adlc-frontend`.

## Evidencia propia

- `npm test` (ejecutado en esta stage): 45 tests, 45 pasan, 0 fallos. Cobertura: `api.js` 100 % líneas, `list.js` 100 % líneas; `app.js` no entra en la cobertura.
- Búsqueda en Brain antes de escribir: `search_sources` «errores» → `[]`; `search_space` «GET /rooms/:id» → `[]`. No hay intents relacionados ni repositorios cargados.

## Cobertura de requisitos

| Requisito | Estado | Evidencia |
| --- | --- | --- |
| RF-01 aviso ante red, timeout o 5xx en GET | Cumple | `outageNotice` (`src/list.js`) y cableado en `showDay` (`src/app.js`); tests AVISO AC-01/AC-02 |
| RF-01 POST no muestra el aviso | Cumple | `submitBooking` y `booking.js` sin cambios; `#outage` solo lo escribe `showDay` |
| RF-02 `role="alert"` separado de `#status` | Cumple | `index.html` línea 25; test AVISO AC-04 |
| RF-02 retirada tras carga correcta | Cumple | `$('outage').innerHTML = ''` en la rama de éxito de `showDay` |
| RF-03 timeout de 8 s cancelado y contado como network | Cumple | `REQUEST_TIMEOUT_MS`, `AbortController`, `finally` limpia el timer; tests AC-06 |
| RF-04 4xx sin aviso | Cumple | `outageNotice` devuelve `null` salvo network o 5xx; test AVISO AC-07 |
| RNF-01 escapado | Cumple | `escapeHtml(apiUrl)`; test AVISO AC-08 |
| RNF-02 tests y cobertura ≥ 80 % | Parcial | Cobertura de líneas del código nuevo en `api.js` y `list.js` 100 %. El cableado de `app.js` no tiene test unitario (ver hallazgo 1) |
| RNF-03 sin dependencias ni reintento | Cumple | Sin cambios en `package.json`; `request` no reintenta |

## Hallazgos

1. **Menor (no bloqueante).** RNF-02 dice que cada comportamiento nuevo tenga tests unitarios. El cableado de `app.js` (tarea 2.3, aún sin marcar en `tasks.md`) solo se verifica a mano y con el recorrido de navegador de `dlv-informe-tests`. La spec admite esa excepción para AC-03 y AC-05, pero no cubre el `catch` de `showDay`. Impacto: una regresión en `showDay` no la detectaría `npm test`.
2. **Menor.** El test «un cuerpo que deja de llegar tras el timeout» depende del orden de microtareas (`await Promise.resolve()` antes de `tick`). Pasa hoy, pero puede ser frágil si cambia el número de `await` en `request`.
3. **Informativo.** Durante un reintento el aviso sigue visible y la carga colgada tarda 8 s en mostrarlo. Es lo que dice la spec (RF-03); no es un defecto.
4. **Informativo.** Las tareas 1.1, 1.2, 2.1, 2.2, 3.1, 3.2 y 4.1 están marcadas `[x]` en `tasks.md`, y la 2.3 sin marcar, aunque el código de la 2.3 ya está en el diff. Conviene que la persona de la gate lo tenga presente al marcarla.

Sin regresiones detectadas: `#status`, `loadErrorMessage` y el flujo de reservas no cambian.

## Qué no he podido comprobar

- Navegador real, capturas y recorridos end to end: no los repito; los cubre `dlv-informe-tests`.
- Contra la `salas-api` real (CORS incluido) y Docker: no se ha probado en esta stage.
