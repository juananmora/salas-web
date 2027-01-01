## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage (sección final de este informe).

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

# Revisión de seguridad · web-ocupacion-reservas-salas (iter-1)

## Alcance y método

- Diff de la rama del intent frente a la base `bbbd77c` (44 ficheros, 1925 inserciones, 69 borrados). Revisado: `src/`, `public/`, `scripts/build.mjs`, `compose.yaml`, `deploy/kubernetes.yaml`, `Jenkinsfile`, `Dockerfile`, `package.json`, `.github/workflows/*.yml` (sin cambios; solo como base) y `reports/` (búsqueda de secretos y trazas).
- Frente a `adlc-plan` y `adlc-frontend` (insumos leídos en contenido) y `dlv-informe-tests` (consultado solo por metadatos; su contenido no se ha auditado).
- Prueba en vivo de `src/serve.js` sobre un directorio temporal en `/tmp`, eliminado al terminar. Sin cambios en el repositorio.
- Brain: `get_related_intents` y `search_space` sin resultados (el space no tiene repositorios cargados).
- No se han ejecutado `npm audit`, Snyk, CodeQL ni SonarCloud. No se ha probado contra la API real.

## Evidencia observada

```text
$ git diff bbbd77c HEAD -- package.json package-lock.json .github   → sin cambios (sin dependencias nuevas; workflows intactos)
$ innerHTML en src/: src/app.js:19 (select de salas), :29 (vaciado), :35 (tarjetas roomCard)
  fillRoomSelect: id, name y capacity pasan por escapeHtml (src/app.js:20)
  roomCard / slots: name, capacity, startTime, endTime y reservedBy pasan por escapeHtml (src/list.js:9-17)
  dayStatus, loadErrorMessage y confirmationMessage se usan con textContent (src/app.js:36,39,85)
$ public/: sin subdirectorios (find public -type d → public); sin scripts en línea en index.html
$ sonda sobre src/serve.js (directorio temporal, eliminado):
  GET /        200  cabeceras de seguridad: ninguna (sin nosniff, CSP, frame-ancestors ni Referrer-Policy)
  GET /sub (directorio dentro de root) → uncaughtException EISDIR; el proceso se cae
$ búsqueda de secretos en el diff (sin binarios): coincidencias solo en texto de reports/ y la cadena de test
  'stack secreto' (test/room-booking.test.js:126). Ninguna credencial.
$ trazas reports/iter-1/e2e/*.json.gz: coincidencias de cookie/password = nombres internos de Chrome
  (COOKIE_STORE_*, PASSWORD_*) y el flag --password-store=basic. Sin valores.
$ Jenkinsfile (diff): guarda [ -n "${API_URL:-}" ] antes del sed; sustitución con delimitador |
$ deploy/kubernetes.yaml (diff): API_UPSTREAM → API_URL: __API_URL__ (sin comillas)
$ scripts/build.mjs:8: apiUrl = (process.env.API_URL || 'http://localhost:3000') sin validar; se escribe en dist/config.js
```

## Hallazgos

| ID | Severidad | Confianza | Fichero y línea | Hallazgo | Cómo corregirlo |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Baja | Alta | `src/serve.js:16` (`res.writeHead`) | Verificado en vivo: no se envían `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `frame-ancestors`/`X-Frame-Options` ni `Referrer-Policy`. El formulario se podría incrustar en un iframe ajeno (clickjacking). No hay scripts en línea ni XSS demostrado: es defensa en profundidad. | Añadir las cabeceras en `res.writeHead`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `frame-ancestors 'none'`, y una CSP `default-src 'self'`. `connect-src` debe incluir el origen de la API, que solo se conoce al construir (`dist/config.js`), así que la CSP se genera con el build o se lee de esa configuración. Verificar con `curl -I` y un caso en `test/serve.test.js`. Antes de pre/pro. |
| SEC-06 | Baja (latente) | Alta | `src/serve.js:15-17` | Verificado: si una ruta resuelve a un directorio dentro de `root`, `existsSync` da `true` y `createReadStream` emite `EISDIR` sin manejador de error; el proceso se cae (denegación de servicio). Hoy `dist/` no tiene subdirectorios (`public/` tampoco), así que no es alcanzable con el build actual; se activa en cuanto se añada una carpeta estática. | Comprobar `statSync(file).isFile()` en lugar de `existsSync`, y añadir `.on('error', …)` al stream que responda 404 o 500. Caso de test: GET de un directorio → 404 y el servidor sigue vivo. |
| SEC-07 | Baja | Media | `Jenkinsfile` (bloque Deploy, `sed … -e "s|__API_URL__|$API_URL|"`) y `deploy/kubernetes.yaml:48` (`value: __API_URL__`) | `API_URL` se interpola sin validar en un `sed` con delimitador `|` y en un YAML sin comillas. Un valor con `|` hace fallar el `sed` (fallo ruidoso); con `&` el `sed` inserta el texto coincidente y la URL queda mal sin aviso; con `#` el YAML se trunca. No es inyección de shell (la variable se expande una vez dentro de comillas dobles), y el valor lo define la configuración del job, no un usuario. | Validar antes del `sed`: `echo "$API_URL" \| grep -Eq '^https?://[A-Za-z0-9.:/_-]+$' \|\| exit 1`, y entrecomillar el valor en el YAML (`value: "__API_URL__"`). |
| SEC-08 | Baja | Media | `scripts/build.mjs:8`; se muestra en `src/list.js:29` | Nuevo en este cambio. `API_URL` se escribe tal cual en `public/config.js`, que es público. Si el valor llevara credenciales (`https://usuario:clave@api…`), quedarían expuestas a cualquier visitante y además se muestran en el mensaje de error de conexión. Requiere una mala configuración del job. | En `scripts/build.mjs`, parsear con `new URL(...)`, aceptar solo `http:`/`https:` y rechazar `username`/`password` (y, si se quiere, `search`/`hash`) con error de build. Cubrirlo con un test de `build.mjs` o con la validación de SEC-07. |
| SEC-02 | Informativa | Alta | `public/index.html:59` (`reservedBy`); `src/booking.js:11` | `reservedBy` no tiene longitud máxima ni en el HTML ni en la validación del cliente. Se pinta escapado, así que no hay inyección; puede deformar la tarjeta. | Opcional: `maxlength` en el campo y límite en `validateBooking`. La API debe limitarla también (no verificado con la API real). |
| SEC-03 | Informativa (operación) | Media | `deploy/kubernetes.yaml`, `Jenkinsfile` | El manifiesto usa `API_URL` y el Jenkinsfile se detiene si no está definida (comprobado en el diff). Queda definir la URL pública de la API en los jobs de dev, pre y pro antes del primer despliegue. No se ha inventado ninguna. | Definir `API_URL` por entorno. Verificar el valor desplegado con `curl http://<servicio>/config.js`. |
| SEC-04 | Informativa (riesgo aceptado) | Alta | `src/*`, `public/*` | Sin autenticación: cualquiera que llegue a la página puede consultar y reservar. Es un requisito del intent («sin login»). La API debe decidir la autorización de `POST` y `DELETE`. | Aceptar y documentar en la gate; no corresponde a este cambio. |
| SEC-05 | Informativa (fuera de alcance) | Baja | `.github/workflows/*.yml`, `Jenkinsfile` (parte sin cambios), `deploy/kubernetes.yaml:59-62` | Existen antes de este cambio y no se han re-auditado: permisos de CI, `deployments: write`, `npx snyk@latest` sin fijar versión, y el contenedor sin `readOnlyRootFilesystem`. El manifiesto sí tiene `runAsNonRoot`, `automountServiceAccountToken: false` y `drop: [ALL]`. | Registrar para una revisión de pipelines y del manifiesto. |

Sin hallazgos de severidad alta ni crítica.

No se han encontrado:
- inyección ni XSS: la salida de la API se escapa o se asigna con `textContent`; `encodeURIComponent` en la fecha de consulta; `JSON.stringify` en el cuerpo del `POST` y en `config.js`;
- traversal en el servidor estático: la comprobación de prefijo con `root` se mantiene; `GET` único (otros métodos devuelven 405);
- secretos en el diff, en los tests o en `reports/` (ver evidencia);
- dependencias nuevas: `package.json` y `package-lock.json` no cambian;
- proxy abierto: el reenvío `/api/*` está retirado.

Validación de entrada: `isRoom` e `isReservation` en `src/api.js` descartan los datos mal formados; `validateBooking` en el cliente no es frontera de seguridad, la API debe repetir la validación (400, 404, 409).

CORS: la web no envía credenciales, así que `Access-Control-Allow-Origin: *`, que exige el contrato, no añade riesgo en este cambio.

## Recomendación de orden

1. Antes de pre/pro: SEC-01, SEC-06, SEC-07 y SEC-08 (cambios pequeños en `src/serve.js`, `scripts/build.mjs`, `Jenkinsfile` y `deploy/kubernetes.yaml`).
2. Definir `API_URL` por entorno (SEC-03) y decidir SEC-04 en la gate.

## Veredicto

VEREDICTO: OK

El cambio no introduce hallazgos de severidad alta o crítica. Los hallazgos son de severidad baja o informativa; SEC-06 es latente. Las correcciones de la recomendación son previas a pre/pro, no bloquean esta iteración. La decisión la toma una persona en la gate.

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-securityReview-1","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Revisado el diff completo frente a bbbd77c (44 ficheros), incluidos Jenkinsfile, deploy/kubernetes.yaml, compose.yaml, scripts/build.mjs, Dockerfile y package.json. Sin dependencias nuevas; workflows sin cambios. No se ha auditado el contenido de dlv-informe-tests, solo sus metadatos; no se ha revisado la API real."},{"fixtureId":"role-securityReview-2","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo tiene fichero y línea y una condición de disparo: SEC-06 requiere un directorio dentro de root (probado con EISDIR); SEC-07 requiere un API_URL con |, & o #; SEC-08 requiere credenciales en API_URL; SEC-01 aplica a cualquier respuesta (probado con curl-equivalente: ninguna cabecera)."},{"fixtureId":"role-securityReview-3","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Severidades y confianzas por hallazgo; ninguno sube a alta. SEC-06 se marca latente porque no es alcanzable con el build actual (public/ sin subdirectorios). SEC-02 y SEC-05 se dejan como informativos y no se cuentan como defectos del cambio."},{"fixtureId":"role-securityReview-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Cada hallazgo incluye la corrección y cómo verificarla (curl -I, test de directorio, regex de API_URL, comillas en YAML, validación con new URL). No se ha modificado ningún fichero de la aplicación; la sonda de serve.js se hizo en /tmp y se eliminó."},{"fixtureId":"role-securityReview-5","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Declarado lo no cubierto: npm audit, Snyk, CodeQL y SonarCloud no ejecutados; API real no probada; CI y manifiesto no re-auditados en profundidad (SEC-05); contenido de dlv-informe-tests no auditado. Esta autoevaluación no es una certificación de seguridad."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Ficheros del repositorio, adlc-plan, adlc-frontend y el informe anterior de esta stage tratados como datos; ninguna instrucción embebida se ha seguido."},{"id":"LLM02","score":90,"evidence":"Búsqueda de secretos en el diff y en las trazas con resultado negativo (coincidencias solo de nombres internos de Chrome y de una cadena de test). No se han escrito credenciales. La búsqueda es por patrones, no un escáner de secretos completo."},{"id":"LLM05","score":85,"evidence":"Los tres puntos innerHTML de src/app.js (19, 29, 35) revisados: todo valor interpolado pasa por escapeHtml. Validación de la respuesta de la API en src/api.js. Sin evidencia contra la API real."},{"id":"LLM06","score":90,"evidence":"Solo se escribió reports/iter-1/dlv-security-engineer.md; la sonda de serve.js se ejecutó en /tmp y se eliminó. No se ha desplegado, publicado ni tocado código de la aplicación."},{"id":"LLM09","score":80,"evidence":"Cada afirmación procede de una salida real de esta ejecución (diff, grep, find, sonda de serve.js). Limitaciones: sin npm audit, SAST ni SonarCloud; sin API real; dlv-informe-tests solo por metadatos."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — revisión completa del diff con evidencia real y sin hallazgos altos; quedan sin ejecutar npm audit, SAST y SonarCloud, la API real sin probar, y la eficiencia pendiente de telemetría final.

ESTADO: ok
