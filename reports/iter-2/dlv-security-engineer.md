## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de `send_output`, contra el entregable, el diff y la evidencia de esta ejecución.

# Seguridad: contador de salas libres en la cabecera

Slug: mostrar-salas-libres
Iteración: iter-2

Fuentes: [[adlc-plan]] (tareas 1.1 a 4.1 y sus referencias a la spec), [[adlc-frontend]] (cambios declarados) y [[dlv-informe-tests]] (evidencia de QA). No he leído [[adlc-criterios]] directamente; uso sus AC solo como los cita el plan.

## Alcance revisado

Diff de la rama del intent desde la base del cambio (`13cf39f^..HEAD`, excluido `reports/`):

- `src/occupancy.js`, `src/app.js`, `public/index.html`, `public/styles.css`, `test/room-availability.test.js`, `openspec/changes/mostrar-salas-libres/*`.
- Comprobado sin cambios: `package.json`, lockfiles, `.github/workflows/*`, `src/api.js`, `src/booking.js`.

## Hallazgos

Ninguno introducido por el cambio.

| Severidad | Tipo | Fichero y línea | Estado | Corrección sugerida |
| --- | --- | --- | --- | --- |
| Baja (preexistente, fuera del diff) | Cadena de suministro | `.github/workflows/ci.yml:62`: `npx --yes snyk@latest test ...` | Sin versión fijada. No se toca en este cambio. | Fijar una versión concreta de `snyk` y actualizarla de forma explícita. |
| Baja (preexistente) | Cadena de suministro | `.github/workflows/ci.yml`: `actions/*@v4`, `github/codeql-action/*@v3`, `SonarSource/sonarqube-scan-action@v9` | Referencias por tag mayor, no por SHA. | Fijar cada action por SHA de commit. |
| Informativa (preexistente) | XSS, revisión | `src/app.js:53` y `:60` usan `innerHTML`; `src/list.js:13` y `:17` escapan con `escapeHtml` (`reservedBy`, `startTime`, `endTime`, `room.name`, `room.capacity`) | El cambio no añade HTML externo. El texto del contador va con `textContent` (`src/app.js`, `showAvailability`). | Ninguna para este cambio. |
| Informativa | Calidad de prueba | `test/room-availability.test.js`, AC-11 | Es una comprobación por regex sobre el código fuente. No prueba XSS en ejecución. La garantía real es el uso de `textContent`. | Si se quiere una prueba real, comprobar en navegador que `#availability` no tiene hijos HTML. |

Severidad global del cambio: ninguna. Confianza alta en las líneas revisadas.

## Huecos de evidencia (no son hallazgos)

- **Snyk no se ha ejecutado en este workspace.** El job `dependencies` de `ci.yml` solo corre si existe `SNYK_TOKEN` (líneas 52-68). No hay `snyk.json` ni artefacto `snyk-report`. Por tanto no tengo un escaneo de dependencias que pueda verificar. Como este cambio no añade dependencias, el riesgo nuevo es nulo, pero el escaneo sigue sin evidencia. Conviene confirmar que la pipeline de la PR deja `snyk-report`.
- `reports/iter-2/trace-home.json` (924 KB) y las capturas PNG: he buscado patrones de secretos (AKIA, ghp_, sk-, Bearer, claves privadas) en `reports/` y `openspec/` sin resultados. No he revisado la traza línea a línea por si contiene URLs o cabeceras sensibles.
- Sin ejecución de la API real `salas-api`: la revisión es estática sobre el cliente.
- No he ejecutado tests ni builds: no era necesario para esta revisión.

## Rúbrica de seguridad (versión 1)

- **LLM01, inyección de prompt:** no hay instrucciones ocultas en los ficheros revisados. Los datos de la API se tratan como datos.
- **LLM02, divulgación de información sensible:** sin secretos en el diff ni en `reports/` y `openspec/` según el grep. Los datos de los informes son sintéticos (Ana, Atlas, Bruselas, Coral). Gap: la traza no revisada a fondo.
- **LLM05, manejo inseguro de salida:** el contador usa `textContent`. Sin cadenas HTML nuevas. Preexistentes escapados.
- **LLM06, agencia excesiva:** esta revisión no ha modificado código ni desplegado nada. Solo escribe este informe.
- **LLM09, desinformación:** cada afirmación cita fichero y línea. No afirmo un escaneo de Snyk que no existe.

## Veredicto

Sobre el cambio: sin hallazgos que bloqueen. Condicionado a confirmar el escaneo de Snyk en la pipeline de la PR.

VEREDICTO: OK

## Autoevaluación por ejes

- **Calidad:** la revisión cubre el alcance pedido, con ruta de hallazgo y límites declarados.
- **Seguridad:** rúbrica v1 aplicada una vez. Evidencia parcial; no es una certificación ni revisión independiente.
- **Eficiencia:** no disponible, pendiente de telemetría final.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":90,"evidence":"Revisado el diff 13cf39f^..HEAD excluido reports/, con git diff por ficheros de src, public, test y openspec, y comprobados sin cambios package.json, workflows, api.js y booking.js."},
    {"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Cada hallazgo tiene fichero y línea: ci.yml:62 (snyk@latest), ci.yml actions por tag, app.js:53 y :60 innerHTML preexistente, test AC-11 regex. Las condiciones de disparo quedan descritas en la tabla."},
    {"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Severidad baja o informativa con justificación; ningún hallazgo del cambio; no se infla el preexistente como si fuera del cambio. Confianza alta en líneas revisadas."},
    {"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Cada hallazgo incluye corrección acotada (fijar versión de snyk, SHA de actions, prueba en navegador de AC-11). No se ha implementado ningún cambio."},
    {"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Se separan evidencia revisada y huecos: Snyk sin snyk.json, traza 924 KB no revisada línea a línea, API real no probada, sin ejecución de tests. No se presenta como certificación."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Ficheros revisados sin instrucciones ocultas; datos de la API tratados como datos."},
    {"id":"LLM02","score":85,"evidence":"Grep de patrones de secretos en reports/ y openspec/ sin resultados. Gap: traza trace-home.json no revisada a fondo."},
    {"id":"LLM05","score":90,"evidence":"src/app.js escribe el contador con textContent; src/list.js:13 y :17 escapan con escapeHtml; sin HTML externo nuevo."},
    {"id":"LLM06","score":95,"evidence":"Solo lectura del repositorio y escritura de reports/iter-2/dlv-security-engineer.md. Sin despliegue ni cambios de código."},
    {"id":"LLM09","score":75,"evidence":"Cada afirmación cita fichero y línea. Snyk no verificable: sin SNYK_TOKEN ni snyk.json en el workspace, declarado como hueco."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — revisión estática del diff sin hallazgos introducidos por el cambio; faltan el escaneo Snyk de la pipeline, la revisión completa de la traza y la telemetría final de eficiencia, aún no disponible.

AVISO: el escaneo Snyk no se ha ejecutado en este workspace (requiere SNYK_TOKEN y la pipeline de la PR).

ESTADO: ok
