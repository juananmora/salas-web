## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección «Autoevaluación»).

# Seguridad

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2 · Trazabilidad: issue #18 de juananmora/salas-web

## Consultas en Brain y fuentes (resultado literal)

- `search_sources` con la consulta «errores»: `[]` (sin resultados).
- `search_space` con la consulta «GET /rooms/:id»: `[]` (sin resultados).
- `get_related_intents`: no consultado en esta stage (las dos búsquedas pedidas no devolvieron nada).
- La solicitud (`adlc-solicitud`) ya está registrada y no puede editarse desde esta stage: estos resultados quedan aquí y en el resumen.

## Alcance revisado

Diff de `aidlc/e779e316` frente a `origin/main` (87fe8d5), `git diff origin/main...HEAD`, sin `reports/` ni capturas:

- Código: `src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css` (152 líneas añadidas en `src`, `public` y `test`).
- Tests: `test/api.test.js`, `test/list.test.js`, `test/style.test.js`.
- Spec: `openspec/changes/mostrar-aviso-api-no-responde/`.
- `package.json` y `package-lock.json` no cambian: no hay dependencias nuevas.
- `Jenkinsfile`, `Dockerfile`, `compose.yaml`, `scripts/` y `deploy/` no cambian en este intent.

Comprobaciones hechas: lectura manual del diff completo; búsqueda de secretos en las líneas añadidas (`password|secret|token|api_key|bearer|AKIA|BEGIN`, sin coincidencias); búsqueda de sumideros peligrosos en las líneas añadidas (`innerHTML`, `eval`, `new Function`, `document.write`, `href=`); flujo de `showDay` y de `request` con el timeout.

No se han ejecutado `npm audit`, un escáner de secretos ni los tests en esta stage. Los resultados de tests provienen del informe de QA y del artefacto de frontend (45/45 en verde, con salida real registrada allí).

## Hallazgos del cambio

Ninguno bloqueante.

### Comprobado sin hallazgo

- **Escapado del aviso (RNF-01, AC-08):** `outageNotice` pasa la URL base por `escapeHtml` (`src/list.js:5` y `src/list.js:32`). El texto del aviso es fijo. El test `test/list.test.js` (AVISO AC-08) cubre `<img src=x>`.
- **Sumideros `innerHTML`:** `src/app.js:36` escribe `''` y `src/app.js:41` escribe solo `outageNotice(...) ?? ''`. El resto de `#status` usa `textContent` (`src/app.js:40`). No entra ningún dato sin escapar en `#outage`.
- **Timeout (RNF-03):** `src/api.js` usa `AbortController` a 8 s, lo limpia en `finally` y no reintenta. Si el cuerpo deja de llegar tras el timeout, se reporta como `network` (`controller.signal.aborted`). No hay fuga de temporizador.
- **Sin dependencias de runtime nuevas (RNF-03):** sin cambios en `package.json`.
- **Secretos:** ninguna coincidencia en las líneas añadidas.
- **Autorización y entradas de usuario:** el cambio no añade entradas nuevas ni rutas de autorización; `submitBooking` no se toca.

### Observación (no atribuible a este cambio)

- **OBS-01 · Baja · `Jenkinsfile:75`, `Jenkinsfile:79`, `Jenkinsfile:81`:** el valor por defecto de `API_URL` se fija antes de la guarda `[ -n "${API_URL:-}" ]`, así que la guarda nunca falla y un entorno sin dirección pública despliega con una URL interna de clúster. La `sed` de la línea 81 inserta `$API_URL` sin escapar. Estos cambios ya están en `main` (commits `f6430a5`, `848885b`, `395d012`) y no forman parte del diff de este intent. Corrección sugerida: quitar el valor por defecto y mantener la guarda; validar `API_URL` antes de la `sed`. Es un tema para otro cambio.

## Resumen de riesgo

| ID | Severidad | Fichero | Bloquea |
| --- | --- | --- | --- |
| OBS-01 | Baja (fuera del cambio) | Jenkinsfile:75–81 | No |

Sin hallazgos del cambio.

## Límites de esta revisión

- Revisión estática del diff. No es una certificación de seguridad ni sustituye un escaneo de dependencias o de secretos.
- No verificado en navegador: AC-03 y AC-05 siguen pendientes de comprobación manual, según el artefacto de frontend.
- La telemetría final de tokens y tiempo no está disponible antes de `send_output`.

VEREDICTO: OK
