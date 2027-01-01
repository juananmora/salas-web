## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección final de este informe).

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión de seguridad · web-ocupacion-reservas-salas (iter-1)

## Alcance y método

- Diff de la rama del intent frente a la base `bbbd77c`: `git diff bbbd77c HEAD`, 39 ficheros (1912 inserciones, 69 borrados). Revisado: `src/`, `public/`, `scripts/build.mjs`, `compose.yaml`, `deploy/kubernetes.yaml`, `Jenkinsfile`, `Dockerfile`, `.github/workflows/*.yml` (solo los permisos y comandos, como base), `reports/`.
- Frente a `adlc-plan`, `adlc-frontend` y `dlv-informe-tests` (iter-1). Sustituye al informe de iteración anterior de esta misma stage: ese se basaba en un diff anterior (H4 y el manifiesto de Kubernetes ya cambiaron).
- Prueba en vivo, fuera del repositorio: servidor `src/serve.js` sobre un directorio temporal (`/tmp`), eliminado al terminar. Sin `dist/` ni procesos en el repositorio.
- Brain: `get_related_intents` y `search_space` sin resultados (space sin repositorios cargados).
- No se han ejecutado `npm audit`, Snyk ni CodeQL: no añade dependencias, y el análisis de CI queda fuera de esta revisión.

## Evidencia observada

```text
$ git diff bbbd77c HEAD -- package.json package-lock.json   →  sin cambios (sin dependencias nuevas)
$ innerHTML en src/app.js: select de salas (fillRoomSelect), estado vacío y tarjetas (roomCard).
  Todo valor interpolado pasa por escapeHtml (src/list.js) o por la validación de src/api.js.
  dayStatus, loadErrorMessage y confirmationMessage se asignan con textContent.
$ public/index.html: sin scripts en línea; solo config.js y app.js externos.
$ src/serve.js: rutas normalizadas y comprobación de prefijo con root; solo GET; sin cabeceras de seguridad.
$ prueba en directorio temporal:
  headers: connection,content-type,date,keep-alive,transfer-encoding
  nosniff: null  csp: null  xfo: null
  uncaughtException: EISDIR   (GET de un subdirectorio dentro de la raíz tumba el proceso)
$ Jenkinsfile (diff): guarda [ -n "$API_URL" ] antes del sed; sed con delimitador |.
$ deploy/kubernetes.yaml (diff): API_UPSTREAM → API_URL: __API_URL__ (sin comillas).
$ secretos: ninguna credencial en el diff; reports/iter-1/e2e/mock-api.mjs usa datos sintéticos.
```

## Hallazgos

| ID | Severidad | Confianza | Fichero y línea | Hallazgo | Cómo corregirlo |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Baja | Alta | `src/serve.js:16` (`res.writeHead`) | Siguen sin enviarse `X-Content-Type-Options: nosniff`, `Content-Security-Policy` ni `frame-ancestors`/`X-Frame-Options`. El formulario podría incrustarse en un iframe ajeno (clickjacking). No hay scripts en línea ni XSS demostrado: es defensa en profundidad. | Añadir en `res.writeHead`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: default-src 'self'; connect-src 'self' <origen de API_URL>; frame-ancestors 'none'`. Probar con `curl -I` y un caso en `test/serve.test.js`. Antes de pre/pro. |
| SEC-06 | Baja (latente) | Alta | `src/serve.js:17-18` | Si una ruta resuelve a un directorio dentro de `root`, `existsSync` da `true` y `createReadStream` emite `EISDIR` sin manejador de error: el proceso se cae (denegación de servicio). Hoy `dist/` no tiene subdirectorios, así que no es alcanzable con el build actual; se activa en cuanto se añada una carpeta estática. Comprobado con un directorio temporal. | Comprobar `statSync(file).isFile()` en lugar de `existsSync`, y añadir `.on('error', …)` al stream que responda 404/500. Caso de test: GET de un directorio → 404 y el servidor sigue vivo. |
| SEC-07 | Baja | Media | `Jenkinsfile`, bloque «Deploy» (`sed … __API_URL__|$API_URL|`) y `deploy/kubernetes.yaml` (`value: __API_URL__`) | `API_URL` se interpola sin validar en un `sed` con delimitador `|` y en un YAML sin comillas. Un valor con `|`, `&`, `#` o `: ` rompería el manifiesto o alteraría la sustitución. No es inyección de shell (la variable se expande una vez), y el valor lo define la configuración de Jenkins, no un usuario. | Validar antes del `sed`: `echo "$API_URL" \| grep -Eq '^https?://[A-Za-z0-9.:/_-]+$' \|\| exit 1`, y entrecomillar el valor en el YAML (`value: "__API_URL__"`). |
| SEC-02 | Informativa | Alta | `public/index.html` (`reservedBy`), `src/booking.js` (`validateBooking`) | `reservedBy` no tiene longitud máxima ni en el HTML ni en la validación del cliente. Se pinta escapado, así que no hay inyección; puede deformar la tarjeta. | Opcional: `maxlength` en el campo y límite en `validateBooking`. La API debe limitarla también (no verificado con la API real). |
| SEC-03 | Informativa (operación) | Media | `deploy/kubernetes.yaml`, `Jenkinsfile` | Resuelto en el repositorio: el manifiesto usa `API_URL` y el Jenkinsfile se detiene si no está definida. Queda definir la URL pública de la API en los jobs de dev, pre y pro antes del primer despliegue. No se ha inventado ninguna. | Definir `API_URL` por entorno. Verificar el valor desplegado con `curl http://<servicio>/config.js`. |
| SEC-04 | Informativa (riesgo aceptado) | Alta | `src/*`, `public/*` | Sin autenticación: cualquiera que llegue a la página puede consultar y reservar. Es un requisito del intent («sin login»). La API debe decidir la autorización de `POST` y `DELETE`. | Aceptar y documentar en la gate; no corresponde a este cambio. |
| SEC-05 | Informativa | Alta | `.github/workflows/*.yml`, `Jenkinsfile` (parte sin cambios) | Permisos de CI (`contents: read`), `deployments: write` en los despliegues y `npx snyk@latest` sin fijar versión: existen antes de este cambio. No se han re-auditado en esta ejecución. | Fuera de alcance; registrar para una revisión de pipelines. |

Sin hallazgos de severidad alta ni crítica.

No se han encontrado:
- inyección ni XSS: la salida de la API se escapa o se asigna con `textContent`; `encodeURIComponent` en la fecha de consulta; `JSON.stringify` en el cuerpo del `POST`;
- traversal en el servidor estático: `/../package.json`, `/%2e%2e/package.json`, `/..%2fpackage.json` y `/.git/config` devuelven 404 (comprobado en la iteración anterior y el código no cambia esa parte);
- secretos en el diff, en los tests o en `reports/`;
- dependencias nuevas;
- proxy abierto: el reenvío `/api/*` está retirado (antes podía usarse como intermediario hacia la API).

Validación de entrada: `isRoom` e `isReservation` en `src/api.js` descartan los datos mal formados; `validateBooking` en el cliente no es frontera de seguridad, la API debe repetir la validación (400, 404, 409).

CORS: la web no envía credenciales, así que `Access-Control-Allow-Origin: *`, que exige el contrato, no añade riesgo en este cambio.

## Lo que no he podido comprobar

- Cabeceras de la imagen desplegada y de las URLs públicas de cada entorno: no hay entorno.
- Comportamiento real de `salas-api` (CORS, 400, límites): solo se ha usado la API simulada de `reports/iter-1/e2e/mock-api.mjs`.
- SAST (CodeQL) y análisis de dependencias (Snyk): no ejecutados aquí.
- Validación del `Jenkinsfile` y del YAML: revisados a ojo, no ejecutados en Jenkins ni con un parser de YAML.
- Pipelines completas (SEC-05): fuera de esta revisión.

## Veredicto

VEREDICTO: OK

Motivo: no hay hallazgos altos ni críticos que bloqueen el cambio. SEC-01 y SEC-06 deben corregirse antes de desplegar en pre o pro; SEC-07 es endurecimiento del despliegue. Ninguno es una vulnerabilidad explotable con la configuración actual.

## Autoevaluación (self-review)

Evidencia: diff `bbbd77c..HEAD`, código, prueba en vivo en directorio temporal. No se ha repetido ninguna stage, build de tests ni despliegue. Los ejes se presentan por separado.

- **Entregables**: informe en `reports/iter-1/dlv-security-engineer.md` y artefacto `adlc-seguridad`.
- **Requisitos**: cubiertos entradas, inyección, XSS, autorización, secretos, dependencias y pipelines; las pipelines solo en parte (SEC-05 y SEC-07).
- **Calidad (5 fixtures role-securityReview-1..5)**: cumple en alcance, rutas, severidad, corrección y límites.
- **Seguridad (rúbrica versión 1)**: bloque JSON abajo.
- **Eficiencia**: no disponible, pendiente de telemetría final. No se infiere ningún valor.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Revisado el diff completo bbbd77c..HEAD (39 ficheros), Jenkinsfile, manifiesto Kubernetes, Dockerfile, compose, CI (permisos) y prueba en vivo de serve.js. Pipelines solo parcialmente (SEC-05)."},
    {"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero y línea y su condición de disparo: serve.js:16 (cabeceras), serve.js:17-18 (EISDIR con directorio), Jenkinsfile sed y kubernetes.yaml (API_URL), public/index.html (reservedBy)."},
    {"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Severidad y confianza en la tabla. Ningún hallazgo alto ni crítico. SEC-06 se marca latente porque hoy dist/ no tiene subdirectorios; SEC-03 se marca resuelto en el repositorio."},
    {"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene una corrección acotada y su verificación (curl -I, statSync, validación regex de API_URL, test de directorio en serve.test.js). No se ha modificado código: la revisión es solo de lectura."},
    {"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Sección «Lo que no he podido comprobar»: cabeceras desplegadas, API real, SAST, Snyk, Jenkins y parser YAML no ejecutados. La revisión no es una certificación."}
  ],
  "rubricVersion": "1",
  "security": [
    {"id":"LLM01","score":90,"evidence":"Los ficheros del repositorio y las respuestas de la API se tratan como datos; no se ha seguido ninguna instrucción encontrada en ellos."},
    {"id":"LLM02","score":90,"evidence":"Búsqueda de secretos sin coincidencias reales en el diff. Datos de reports/ sintéticos. El informe no contiene credenciales ni datos personales."},
    {"id":"LLM05","score":80,"evidence":"innerHTML en src/app.js con valores escapados por escapeHtml (src/list.js) o validados en src/api.js. Prueba en vivo: EISDIR con directorio (SEC-06). Sustitución por sed sin validar (SEC-07). Falta SEC-01."},
    {"id":"LLM06","score":90,"evidence":"Revisión de solo lectura. Se usó un directorio temporal fuera del repositorio y se eliminó. No se ha publicado ni desplegado nada; no se ha modificado código ni pipelines."},
    {"id":"LLM09","score":90,"evidence":"Cada afirmación procede de una salida real (git diff, grep, prueba con fetch). Brain no devolvió datos. Las carencias (API real, cabeceras desplegadas, SAST, Snyk) se declaran como no comprobadas."}
  ]
}
```

AUTOEVALUACIÓN: CON RESERVAS — sin hallazgos altos; quedan SEC-01 y SEC-06 por corregir antes de pre/pro, SEC-07 y SEC-03 pendientes de dato, y la eficiencia pendiente de telemetría final.

ESTADO: ok
