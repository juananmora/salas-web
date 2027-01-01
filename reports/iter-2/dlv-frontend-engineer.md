AVISO: `aidlc-search_space` («GET /rooms/:id») y `aidlc-get_artifact` de `adlc-plan` y `adlc-criterios` devolvieron error de herramienta en dos intentos; `aidlc-search_sources` («errores») devolvió `[]`. La iteración (`iter-2`) y los criterios (AC-01 a AC-10) se tomaron de `tasks.md` y de `specs/api-unavailable-notice/spec.md` del repositorio.

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de esta stage (ver abajo).

## Consultas en Brain y fuentes (resultado literal)

- `search_sources` con la consulta «errores»: `[]` (sin resultados).
- `search_space` con la consulta «GET /rooms/:id»: error de herramienta («Tool execution failed»), sin resultados que devolver. No se ha podido comprobar si hay trabajo de otros intents.
- `get_related_intents`: no llamado. `get_component`/`get_code_file`: no aplicables (el space no tiene repositorios cargados, según la propia solicitud).

## Alcance y cambios en la spec

No cambié el delta de la spec: el comportamiento implementado es el de `specs/api-unavailable-notice/spec.md` (RF-01 a RF-04, RNF-01 a RNF-03). Una decisión de implementación, sin cambiar requisitos: el aviso de 5xx usa el mismo texto que el de red («No se puede conectar con la API (URL)…»), como indica `design.md`.

## Entregables

- `src/api.js`: `REQUEST_TIMEOUT_MS = 8000`; `request` aborta con `AbortController` y traduce el aborto (en la petición o al leer el cuerpo) a `ApiError('network')`. Sin reintento. La señal se pasa también a `POST /reservations`.
- `src/list.js`: `outageNotice(error, apiUrl)`: devuelve el HTML del aviso (URL escapada) para `network` y `http` ≥ 500; `null` para 4xx, `invalid` y otros errores.
- `public/index.html`: `<div id="outage" role="alert">` antes de `#status` (que conserva `role="status"`).
- `public/styles.css`: regla `#outage` (borde y fondo destacados con `--error`), `#outage:empty` oculto, `.outage-message`.
- `src/app.js`: `showDay` escribe `outageNotice(...) ?? ''` en `#outage` en el `catch` y lo vacía al completar una carga correcta. `submitBooking` no se toca.
- Tests: `test/api.test.js` (nuevo: red, 5xx, 4xx, timeout con temporizador simulado, cuerpo colgado tras el timeout, respuesta a tiempo que no aborta); `test/list.test.js` (`outageNotice`: red, 5xx, 4xx, invalid, error genérico, escapado); `test/style.test.js` (`#outage` con `role="alert"`, `#status` con `role="status"`, regla CSS).
- `openspec/changes/mostrar-aviso-api-no-responde/tasks.md`: marcadas `- [x]` 1.1, 1.2, 2.1, 2.2, 3.1, 3.2. Quedan sin marcar 2.3 y 4.1 (ver pendientes).

## Evidencia

`npm test` (salida resumida):

```
ℹ tests 45
ℹ pass 45
ℹ fail 0
ℹ api.js       | 100.00 | 100.00 | 100.00 |
ℹ list.js      | 100.00 | 100.00 | 100.00 |
ℹ all files    |  99.56 |  96.52 | 100.00 |
```

`reports/junit.xml` contiene los casos «AVISO AC-01 … AC-08» y ningún `<failure>`.

`API_URL=http://localhost:3000 npm run build`: «Built salas-web local (local) for API http://localhost:3000»; `dist/` eliminado después.

`git diff --stat`: 7 ficheros modificados y 1 nuevo (`test/api.test.js`). `package.json` no cambia (sin dependencias nuevas; sin bucle de reintento).

## Pendiente / no comprobado

- Tarea 2.3 (cableado en `app.js`) y 4.1 (extremo a extremo en navegador con API simulada: caída, 5xx, petición colgada, recuperación, fallo de POST): **no ejecutadas**. `app.js` no tiene tests unitarios y no he abierto el navegador; el cableado está escrito pero no verificado en página.
- Responsive y accesibilidad de teclado/foco del aviso: solo verificado por los tests de estilos y marcado, no en navegador.
- Sin telemetría final de tokens/tiempo en este momento.

## Autoevaluación

- Entregables: código, tests, CSS/HTML y `tasks.md` existen; el artefacto `adlc-frontend` se registra tras este informe.
- Requisitos: RF-01, RF-03, RF-04, RNF-01, RNF-02 (cobertura del código nuevo 100 % en `api.js` y `list.js`), RNF-03 cubiertos por tests o inspección. RF-02 y AC-03/AC-04/AC-05 solo por código y tests de marcado; AC-05 (recuperación en página) y AC-03 sin verificación en navegador.
- Calidad: tests verdes con salida real; el cableado de `app.js` no está probado.
- Reglas: sin dependencias nuevas; escapado de URL y textos de la API; sin git.
