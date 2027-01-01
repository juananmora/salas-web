## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección «Autoevaluación»).

# Seguridad

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2 · Trazabilidad: issue #18 de juananmora/salas-web

## Consultas en Brain y fuentes (resultado literal)

- `search_sources` «errores»: `[]`.
- `search_space` «GET /rooms/:id»: `[]`.
- `get_related_intents`: no consultado en esta stage (las dos búsquedas pedidas no devolvieron nada).

## Alcance revisado

Diff de la rama del intent frente a `59c4e81` (merge de la PR #17), excluidas las carpetas `reports/`:
`src/api.js`, `src/list.js`, `src/app.js`, `public/index.html`, `public/styles.css`, `test/api.test.js`, `test/list.test.js`, `test/style.test.js`, `Jenkinsfile`, y `openspec/changes/mostrar-aviso-api-no-responde/`.
`package.json` y `package-lock.json` no cambian: no hay dependencias nuevas.

Comprobaciones hechas: lectura manual del diff, `escapeHtml` en `src/list.js:5`, uso de `innerHTML` y `textContent` en `src/app.js`, cumplimiento de la regla «sin dependencias de runtime», y cobertura de los tests de escape del aviso (AC-08).
No se ha ejecutado un escáner de secretos, `npm audit` ni los tests: el diff no añade dependencias y los tests ya figuran en el informe de QA (`reports/iter-2/dlv-qa-engineer.md`).

## Hallazgos

### SEC-01 · Baja · `Jenkinsfile:75` y `Jenkinsfile:79`

- **Qué pasa:** el pipeline fija un valor por defecto para `API_URL`: `http://salas-api.salas-${env.TARGET}.svc.cluster.local:8080`. Después, la guarda `[ -n "${API_URL:-}" ] || exit 1` ya no puede fallar, porque `API_URL` siempre tiene valor. El mensaje «API_URL is not set» queda como código muerto.
- **Efecto:** si un entorno olvida su dirección pública, el despliegue sigue adelante con una URL interna de clúster (no accesible desde el navegador) y no falla de forma visible. No afecta a la confidencialidad; sí a la disponibilidad y a la detección de errores de configuración.
- **Condición:** un entorno sin `API_URL` configurada.
- **Corrección:** quitar el valor por defecto y mantener la guarda, o fijar `API_URL` explícitamente en la configuración de cada entorno. Verificación: ejecutar el stage sin `API_URL` y comprobar que termina con error.
- **Confianza:** alta (lectura directa del código).

### SEC-02 · Baja · `Jenkinsfile:81`

- **Qué pasa:** `sed -e "s|__API_URL__|$API_URL|"` inserta el valor sin escapar. Si contiene `|`, `&` o `\`, el manifiesto resultante se corrompe o cambia.
- **Condición:** un valor de `API_URL` con esos caracteres. El valor viene de la configuración del pipeline, no de un usuario, por lo que el riesgo es bajo.
- **Corrección:** validar `API_URL` con una expresión regular (esquema `http`/`https` y caracteres permitidos) antes de usarlo, o sustituir con una herramienta que no interprete caracteres especiales.
- **Confianza:** media (no he verificado de dónde sale el valor en Jenkins).

### SEC-03 · Informativo · alcance del cambio

- El cambio de `Jenkinsfile` (líneas 72–77) no aparece en `openspec/changes/mostrar-aviso-api-no-responde/` ni en el plan. `CLAUDE.md` exige una spec antes del código y «one feature per pull request».
- **Corrección:** o bien añadir el requisito a la spec (antes del código, como dice la regla de alcance), o bien sacar el cambio de la PR y tratarlo aparte. Esto no es un fallo de seguridad por sí mismo, pero afecta al control de cambios.

### Sin hallazgos (comprobado)

- **Escape del aviso:** `outageNotice` pasa la URL base por `escapeHtml` (`src/list.js:5` y `outageNotice`). El test AC-08 lo cubre con `<img src=x>`.
- **Texto de estado:** `#status` se escribe con `textContent`; el `innerHTML` de `#outage` recibe solo `outageNotice(...)` o una cadena vacía.
- **Sin reintentos ni dependencias nuevas:** el timeout cancela y no reintenta (`src/api.js`); `package.json` no cambia.
- **Timeouts:** `clearTimeout` en `finally`, sin fugas de temporizador.
- **Secretos:** lectura manual del diff; no aparecen claves, tokens ni credenciales. No ejecutado un escáner.

## Resumen de riesgo

| ID | Severidad | Fichero | Bloquea |
| --- | --- | --- | --- |
| SEC-01 | Baja | Jenkinsfile:75, 79 | No |
| SEC-02 | Baja | Jenkinsfile:81 | No |
| SEC-03 | Informativo | Jenkinsfile / openspec | No |

VEREDICTO: OK
