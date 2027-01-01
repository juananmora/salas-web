## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección final de este informe).

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión de seguridad · web-ocupacion-reservas-salas (iter-1)

## Alcance y método

- Diff de la rama del intent frente a la base: `git diff bbbd77c HEAD` (34 ficheros; código en `src/`, `public/`, `scripts/build.mjs`, `compose.yaml`, tests y documentación; los binarios y `lcov`/`junit` se han revisado solo por su nombre).
- Lectura de `CLAUDE.md`, `openspec/changes/web-ocupacion-reservas-salas/` (proposal, design, specs, tasks), `Dockerfile`, `deploy/kubernetes.yaml`, `.github/workflows/*.yml`, `Jenkinsfile`, `scripts/*.sh`.
- Búsqueda de secretos, tokens y claves en el diff; búsqueda de sumideros DOM (`innerHTML`, `insertAdjacentHTML`, `eval`, `document.write`).
- Prueba en vivo del servidor estático: `node scripts/build.mjs` con `API_URL=http://localhost:3000` y `node src/main.js` en el puerto 8120, con `curl`. Se eliminaron `dist/` y el proceso al terminar.
- Brain: `get_related_intents` y `search_space` no devolvieron nada relevante (space sin repositorios cargados).
- No se ha ejecutado `npm audit` ni Snyk: el cambio no añade dependencias (ver hallazgo de dependencias).

## Evidencia observada

```text
$ git diff --stat bbbd77c HEAD  →  34 files changed, 1586 insertions(+), 65 deletions(-)
$ git diff bbbd77c HEAD -- package.json package-lock.json  →  sin cambios
$ grep sinks: innerHTML solo en src/app.js:25 (select de salas), :35 (vacío), :41 (tarjetas); todo valor interpolado pasa por escapeHtml (src/list.js:3) o por la validación de src/api.js
$ <script> en public/index.html: solo externos (config.js y app.js), sin scripts en línea
$ prueba de traversal (servidor estático, puerto 8120):
  /                      200 text/html
  /../package.json       404 text/plain
  /%2e%2e/package.json   404 text/plain
  /..%2fpackage.json     404 text/plain
  /.git/config           404 text/plain
  /%00                   404 text/plain
  /config.js/            404 text/plain
  /styles.css?x=1        200 text/css
  servidor vivo tras las peticiones (GET / → 200)
$ secretos: ninguna coincidencia de password/secret/token/api_key/PRIVATE KEY en el código; «stack secreto» aparece solo como texto de prueba en test/room-booking.test.js (error simulado, no es un secreto)
```

## Hallazgos

| ID | Severidad | Confianza | Fichero y línea | Hallazgo | Cómo corregirlo |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Baja | Alta | `src/serve.js:16` | El servidor estático no envía cabeceras de seguridad: ni `X-Content-Type-Options: nosniff`, ni `Content-Security-Policy`, ni `frame-ancestors`/`X-Frame-Options`. El formulario de reserva podría incrustarse en un iframe de otro sitio (clickjacking). Riesgo de defensa en profundidad: hoy no hay scripts en línea ni XSS demostrado. | Añadir en `res.writeHead` las cabeceras `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` y `Content-Security-Policy: default-src 'self'; connect-src 'self' <origen de API_URL>; frame-ancestors 'none'`. Verificar con `curl -I` y con un test en `test/serve.test.js`. |
| SEC-02 | Informativa | Alta | `public/index.html`, `src/booking.js` | `reservedBy` no tiene longitud máxima ni en el HTML (`maxlength`) ni en la validación del cliente. Un texto muy largo se pinta escapado (no hay inyección), pero puede deformar la tarjeta. La limitación real la debe poner la API. | Opcional: `maxlength` en el campo y un límite en `validateBooking`; confirmar que la API limita la longitud. |
| SEC-03 | Informativa (operación, no código) | Media | `deploy/kubernetes.yaml` (sin cambios en este intent) | El manifiesto de Kubernetes todavía define `API_UPSTREAM` (resto del proxy retirado) y no define `API_URL`. Con el valor por defecto, el build escribe `http://localhost:3000` en `config.js`, y el navegador del visitante intentaría llamar a su propio `localhost`. No hay fuga de datos, pero el despliegue no funcionaría y la API quedaría sin origen configurado. | Sustituir `API_UPSTREAM` por `API_URL` con la dirección pública de la API por entorno, y actualizarlo en la stage de release. |
| SEC-04 | Informativa (riesgo aceptado) | Alta | `src/*` y `public/*` | La web no tiene autenticación: cualquiera que llegue a la página puede consultar y reservar. Es un requisito explícito del intent («sin login»). La API debe decidir sobre la autorización de `POST` y `DELETE`. | Aceptar y documentar en la aprobación de la gate; no corresponde a este cambio. |
| SEC-05 | Informativa | Alta | `.github/workflows/*`, `Jenkinsfile` (sin cambios en este intent) | Los permisos de CI (`contents: read`), el despliegue a pro (`deployments: write`) y el uso de `npx snyk@latest` sin fijar versión existen antes de este cambio. No los he auditado a fondo porque están fuera del diff. | Fuera de alcance de este cambio; registrar para una revisión de pipelines. |

Sin hallazgos de severidad alta o crítica. No se han encontrado:
- inyección o XSS: todo texto de la API pasa por `escapeHtml` (`src/list.js:3`) o por `textContent`; los identificadores y valores que entran en atributos o en `innerHTML` se escapan;
- traversal en el servidor estático (ver prueba en vivo);
- secretos ni credenciales en el código, en los tests ni en `reports/` (datos sintéticos: Ana, Luis, Pablo, Marta);
- dependencias nuevas: `package.json` y `package-lock.json` no cambian;
- proxy abierto: se ha retirado el reenvío `/api/*` que existía en `src/serve.js` (antes podía usarse como intermediario hacia la API). Sigue respondiendo 404 (`test/serve.test.js`).

Validación de entrada: la web valida los datos que recibe de la API (`isRoom`, `isReservation` en `src/api.js`) y descarta los mal formados; `encodeURIComponent` en la fecha de consulta; `JSON.stringify` en el cuerpo del `POST`. La validación del cliente no es frontera de seguridad: la API debe repetirla (400/404/409).

CORS: la web no envía cookies ni credenciales (`fetch` sin `credentials`), así que `Access-Control-Allow-Origin: *` de la API, que exige el contrato, no abre riesgo adicional en este cambio.

## Lo que no he podido comprobar

- Las cabeceras HTTP de la imagen desplegada y de la URL pública de cada entorno: no hay entorno desplegado.
- El comportamiento real de la API (CORS real, 400 reales, límites de longitud): se ha revisado con la API simulada de `reports/iter-1/e2e/mock-api.mjs`, no con `salas-api`.
- Un análisis SAST (CodeQL) y un análisis de dependencias (Snyk): están en la CI, pero no los he ejecutado aquí.
- Un lector de pantalla o un recorrido de teclado como comprobación de seguridad: no aplica al veredicto.
- Pipelines completas (SEC-05): fuera del diff.

## Veredicto

VEREDICTO: OK

Motivo: no hay hallazgos altos ni críticos que bloqueen el cambio. SEC-01 es una mejora recomendada (cabeceras) y SEC-03 es un riesgo de despliegue que debe corregirse antes de la primera publicación en un entorno, aunque no es una vulnerabilidad del código.

## Autoevaluación (self-review)

Evidencia usada: diff `bbbd77c..HEAD`, código y pruebas en vivo descritos arriba. No se ha repetido ninguna stage, build de tests ni despliegue para mejorar la nota. Los ejes se presentan por separado.

- **Entregables**: informe en `reports/iter-1/dlv-security-engineer.md` y artefacto `adlc-seguridad` registrado (ver send_output).
- **Requisitos**: el alcance es revisar el diff; cubierto: entradas, inyección, XSS, autorización, secretos, dependencias y pipelines. Pipelines solo de forma parcial (SEC-05).
- **Calidad (Agent Lab, 5 fixtures role-securityReview-1..5)**: cumple en alcance, rutas concretas, severidad/confianza y dirección de corrección; límites explícitos en «Lo que no he podido comprobar».
- **Seguridad (rúbrica versión 1)**: ver bloque JSON.
- **Eficiencia**: no disponible, pendiente de telemetría final. No se infiere ningún valor.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Se revisa el diff completo bbbd77c..HEAD (34 ficheros), manifiestos, CI, Jenkinsfile, Dockerfile y la prueba en vivo del servidor estático. Pipelines solo parcialmente (SEC-05)."},
    {"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero y línea (serve.js:16, kubernetes.yaml, index.html/booking.js, workflows) y la condición que lo dispara. SEC-04 y SEC-05 están fuera del diff y se indican así."},
    {"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Severidad y confianza en la tabla. No hay hallazgos altos ni críticos; SEC-02 se marca informativa para no inflar el riesgo. Confianza media en SEC-03 porque depende de la configuración de despliegue."},
    {"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene una corrección acotada (cabeceras, maxlength, API_URL en el manifiesto) y la verificación (curl -I, test en serve.test.js). No se ha modificado código."},
    {"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Sección «Lo que no he podido comprobar»: cabeceras de la imagen desplegada, API real, SAST y análisis de dependencias no ejecutados. La revisión no es una certificación."}
  ],
  "rubricVersion": "1",
  "security": [
    {"id":"LLM01","score":90,"evidence":"Los ficheros del repositorio y los datos de la API se tratan como datos; no se ha seguido ninguna instrucción encontrada en ellos."},
    {"id":"LLM02","score":90,"evidence":"Búsqueda de secretos sin coincidencias reales; «stack secreto» es texto de un test. Datos de reports/ sintéticos. El informe no contiene secretos."},
    {"id":"LLM05","score":85,"evidence":"innerHTML solo en src/app.js:25,35,41 con valores escapados por escapeHtml (src/list.js:3) o validados en src/api.js; prueba de traversal en vivo sin fuga. Falta SEC-01 (cabeceras CSP/nosniff)."},
    {"id":"LLM06","score":90,"evidence":"Revisión de solo lectura sobre el repositorio. Se creó dist/ para la prueba en vivo y se eliminó junto con el proceso. No se ha publicado ni desplegado nada; no se ha modificado código ni pipelines."},
    {"id":"LLM09","score":90,"evidence":"Cada afirmación procede de una salida real (git diff, grep, curl). Brain no devolvió datos; las carencias (API real, cabeceras desplegadas, SAST) se declaran como no comprobadas."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — revisión sin hallazgos altos; quedan SEC-01 (cabeceras), SEC-03 (API_URL en Kubernetes) y la eficiencia pendiente de telemetría final.

ESTADO: ok
