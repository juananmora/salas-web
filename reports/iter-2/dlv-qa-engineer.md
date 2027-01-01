## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de esta stage (sección «Autoevaluación» y bloque `self-review-json`).

# Informe de pruebas

Slug: mostrar-aviso-api-no-responde · Iteración: iter-2 · Trazabilidad: issue #18 de juananmora/salas-web · Sub-issues de tareas: #19–#26

## Veredicto

VEREDICTO: OK

Recomiendo seguir adelante: los 9 recorridos de navegador y los 45 tests unitarios pasan con salida real, y la cobertura del código nuevo supera el 80 %. Quedan dos huecos declarados (Docker/despliegue y AC-08 en navegador) que no bloquean, pero una persona debe mirarlos en la gate.

## Conclusiones

1. **Demostrado:** con la API caída (conexión rechazada real en `:3000`), con 5xx en `GET /rooms` o en `GET /reservations`, y con una petición colgada, la página muestra el aviso en `#outage` (`role="alert"`) con la URL base, separado de `#status` (`role="status"`). El aviso aparece a los 8 026 ms en el caso colgado, según el límite de 8 s.
2. **Demostrado:** un 4xx no muestra el aviso y conserva el mensaje existente («La API ha respondido con un error…»); un fallo de `POST /reservations` muestra el error del formulario y no el aviso; al recargar con la API sana el aviso desaparece y aparecen las salas.
3. **No demostrado en navegador:** el escapado HTML de la URL base (AC-08). La URL base es fija en `public/config.js` y solo lo cubre el test unitario `AVISO AC-08`. Tampoco se ha probado contra la `salas-api` real ni en Docker/despliegue.
4. **Riesgo que queda:** el aviso sigue visible mientras se reintenta la carga (`showDay` solo lo retira al completar una carga correcta), y el tiempo hasta el aviso en una API colgada es de 8 s. Son comportamientos aceptables según la spec, pero conviene confirmarlos en la gate (supuestos A1 y A2).
5. **Rendimiento:** el aviso no añade coste medible: LCP 77 ms y CLS 0,01 con la API caída (traza MCP), y carga completa de 19 ms con la API sana (Performance API). Son cifras de un servidor local, no de red real.

## Qué se ha probado

- **Entorno:** sitio construido con `API_URL=http://localhost:3000 npm run build` y servido con `PORT=8080 npm start` (Node v22.24.0 en el sandbox; el repo pide Node ≥ 24 en `package.json`). La API de `:3000` no tiene servidor, así que la caída del escenario 1 es real. El resto de escenarios usa `page.route` de Playwright (Chromium, `/usr/bin/chromium`) para simular 5xx, cuelgue, 4xx y fallo de POST. No se usó `reports/iter-1/e2e/mock-api.mjs` porque no tiene modos de fallo.
- **Versiones de la fuente:** código de la rama del intent (commit `82f685e`, `aidlc(dlv-frontend)`). Spec `openspec/changes/mostrar-aviso-api-no-responde/specs/api-unavailable-notice/spec.md` (RF-01 a RF-04, RNF-01 a RNF-03, AC-01 a AC-10), plan `adlc-plan` (iter-2), criterios `adlc-criterios` y el informe `adlc-frontend` con su `evidencia-tests-dlv-frontend`.
- **Criterios cubiertos:** AC-01, AC-02, AC-02b (5xx en `/rooms`), AC-03, AC-04, AC-05, AC-06, AC-07 en navegador; AC-08, AC-09 y AC-10 por tests unitarios e inspección.
- **Brain y fuentes:** `search_sources` «errores» = `[]`. `search_space` «GET /rooms/:id» = `[]`. No se ha llamado a `get_related_intents` ni se han cargado repositorios en el space, así que no hay trabajo de otros intents que citar.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| AC-01 API caída por red | Con `:3000` sin servidor: aviso con la URL base, 0 salas | PASS | `reports/iter-2/e2e/` y captura ![caída](capturas/aviso-api-caida-red.png) |
| AC-04 role alert separado | `#outage` `role=alert`, `#status` `role=status` | PASS | Misma ejecución (`outageRole=alert statusRole=status`) |
| AC-02 5xx en reservations | `GET /reservations` 500 → aviso | PASS | Captura ![5xx](capturas/aviso-5xx-reservations.png) |
| AC-02b 5xx en rooms | `GET /rooms` 503 → aviso | PASS | Misma ejecución |
| AC-06 petición colgada | Sin respuesta → cancela a los 8 s y muestra el aviso | PASS | Tardó 8 026 ms (rango 7 500–12 000 ms) |
| AC-07 4xx | `GET /rooms` 404 → mensaje existente, sin aviso | PASS | `outage` vacío, estado «La API ha respondido con un error…» |
| AC-05 recuperación | Aviso visible → «Recargar» con API sana → desaparece y aparecen 2 salas | PASS | Captura ![recuperada](capturas/recuperada-sin-aviso.png) (estado «2 salas el 2027-01-01.») |
| AC-03 POST falla | Reserva con `POST` abortado → error en formulario, sin aviso | PASS | `formAlert`: «No hay conexión con la API. Inténtalo de nuevo en unos minutos.» |
| RENDIMIENTO | Medidas de carga con la API sana | PASS | Ver sección Rendimiento |
| AVISO AC-01…AC-08 (unit) | `api.js` y `list.js` | PASS (45/45) | `reports/iter-2/junit/unit.xml` |

Capturas: 4 de 9 recorridos (caída, 5xx en reservations, recuperación, inicio con API sana). Los demás recorridos quedan como resultado textual de la ejecución.

## Rendimiento

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP (traza MCP, API caída) | 77 ms (render delay 76 ms; TTFB 1 ms) | Sin línea base previa | Sin coste visible; el retraso es de render, no de red |
| CLS (traza MCP, API caída) | 0,01 | Sin línea base previa | Estable |
| CLS (Playwright, API sana) | 0,026 | Sin línea base previa | Estable; ligeramente mayor con la API sana (salas cargadas) |
| TTFB (Playwright, API sana) | 2,1 ms | Sin línea base previa | Servidor local |
| DOMContentLoaded / carga completa | 18,7 ms / 19 ms | Sin línea base previa | Servidor local |
| Peticiones / peso transferido | 9 / 18 967 bytes (~18,5 KB) | Sin línea base previa | Peso pequeño; no hay JS adicional por el aviso |
| Petición más lenta | `config.js`, 5,4 ms | Sin línea base previa | Local |
| Tiempo hasta el aviso con API colgada | 8 026 ms | Límite de diseño: 8 s | Es el límite de RF-03; ajustable con `REQUEST_TIMEOUT_MS` |
| FCP | No medido | — | No se capturó en la ejecución |

Dónde se midió: la traza `reports/iter-2/e2e/trace-aviso-api-caida.json.gz` (MCP `performance_start_trace`, con recarga y API caída) y las métricas de Performance API de la ejecución de Playwright (API sana). Las cifras son de `localhost`; no representan red real.

## Fallos y análisis

No hubo fallos en los 9 recorridos ni en los 45 tests unitarios.

Incidencias vistas en consola (no son fallos del cambio):
- `ERR_CONNECTION_REFUSED` en la caída real y `500` o `ERR_FAILED` en los fallos provocados: esperados.
- `404` en `favicon.ico` del sitio: preexistente, no lo introduce este cambio y no se ha tocado.

Riesgos menores (gravedad baja):
- Mientras se reintenta, el aviso previo sigue visible hasta que la carga termina. Es coherente con la spec, pero puede confundir si la API vuelve deprisa.
- En una API colgada, el aviso tarda 8 s en aparecer. Es el valor propuesto (A1) y falta confirmarlo en la gate.

## Qué no se ha probado

- **Docker/`compose.yaml` y despliegue en cluster:** no se ejecutaron. La spec no lo exige, pero no hay evidencia de ese runtime.
- **AC-08 en navegador:** el escapado solo está cubierto por test unitario (`<img>` → `&lt;img`).
- **API real `salas-api`:** se simuló (caída real más `page.route`). No se ha comprobado CORS contra la API real.
- **Accesibilidad con lector de pantalla** (anuncio de `role="alert"`) y **responsive visual del aviso** a 360 px: solo los tests de marcado y de anchos fijos.
- **Solapamiento con `web-ocupacion-reservas-salas` (RF-06):** `src/list.js` y `src/app.js` se tocan en ambos cambios; el rebase queda pendiente.
- **Valores pendientes de gate:** timeout de 8 s (A1) y texto y posición definitivos del aviso (A2).
- **`junit/e2e.xml`:** el repositorio no tiene Playwright como dependencia. El XML lo he generado a partir de los resultados reales de la ejecución con Playwright MCP, no con un reporter de Playwright. Los nombres y el recuento (9/9) coinciden con la salida, pero no es salida de un runner.
- **Telemetría final de tokens y tiempo:** no disponible.

## Para que lo verifiques tú

- [ ] Abre un terminal en la raíz del repo y ejecuta `npm test`. Debe terminar con `pass 45` y `fail 0`.
- [ ] Arranca el sitio con la API apagada: `API_URL=http://localhost:3000 npm run build && PORT=8080 npm start`. Abre http://localhost:8080/ en el navegador. Debes ver un aviso destacado «No se puede conectar con la API (http://localhost:3000)…» encima de la lista, y la línea de estado con el mismo mensaje. No aparecen salas.
- [ ] Arranca la API de salas en el puerto 3000 y pulsa **Recargar**. El aviso debe desaparecer y aparecer las salas con su ocupación.
- [ ] Con la API sana, intenta reservar con la API ya apagada. No debe aparecer el aviso; el formulario debe mostrar «No hay conexión con la API…».
- [ ] Para el límite de tiempo: con una API que no responde (p. ej. detén el proceso a mitad de una respuesta), el aviso debe aparecer en unos 8 segundos.

## Evidencia

Comandos y salida real:

```
$ npm test            (node --test … con reporters spec, junit y lcov)
ℹ tests 45
ℹ pass 45
ℹ fail 0
ℹ api.js       | 100.00 | 100.00 | 100.00
ℹ list.js      | 100.00 | 100.00 | 100.00
ℹ all files    |  99.56 |  96.52 | 100.00

$ node --test … --test-reporter=junit --test-reporter-destination=reports/iter-2/junit/unit.xml --test-reporter=lcov --test-reporter-destination=reports/iter-2/coverage/lcov.info
  → 45 <testcase>, 0 <failure>; casos «AVISO AC-01…AC-08»
  → LCOV total LH/LF = 227/228 = 99.56 %

$ Playwright (MCP, Chromium) sobre http://localhost:8080, 9 recorridos:
  AC-01 PASS · AC-04 PASS · AC-02 PASS · AC-02b PASS · AC-06 PASS (8026 ms)
  AC-07 PASS · AC-05 PASS · AC-03 PASS · RENDIMIENTO PASS (loadMs 19)

$ performance_start_trace (MCP chrome-devtools, recarga con API caída)
  LCP 77 ms · CLS 0.01 · TTFB 1 ms · traza reports/iter-2/e2e/trace-aviso-api-caida.json.gz

$ curl -o /dev/null -w "%{http_code}" http://localhost:8080/favicon.ico  → 404 (preexistente)
```

Ficheros producidos: `reports/iter-2/junit/unit.xml`, `reports/iter-2/junit/e2e.xml`, `reports/iter-2/coverage/lcov.info`, `reports/iter-2/capturas/*.png` (4), `reports/iter-2/e2e/trace-aviso-api-caida.json.gz`. Tareas actualizadas en `openspec/changes/mostrar-aviso-api-no-responde/tasks.md`: 2.3 y 4.1 marcadas (verificadas en navegador). `dist/` eliminado y servidor parado.

Eficiencia: no disponible, pendiente de telemetría final.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"adlc-plan (iter-2): cada tarea 1.1 a 4.1 con su verificación y sus AC; la tabla Resultados enlaza AC-01 a AC-07 y RENDIMIENTO con su prueba. Alcance de ejecución explícito en «Qué se ha probado». Hueco: AC-08 solo unitario."},
    {"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":90,"evidence":"node:test (framework del repo): 45 pass, 0 fail; api.js y list.js al 100 % de líneas; reports/iter-2/junit/unit.xml con 45 testcase y 0 failure, incluidos AVISO AC-01 a AC-08."},
    {"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Playwright sobre Chromium, http://localhost:8080, 9 recorridos con aserciones sobre DOM y atributos role; 4 capturas en reports/iter-2/capturas. Hueco: AC-08 y responsive en navegador."},
    {"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":60,"evidence":"Sitio construido y servido en local (npm run build y npm start). Consola revisada: errores esperados por los fallos provocados y 404 de favicon.ico preexistente. Sin Docker ni despliegue en cluster: la spec no lo exige, y no hay evidencia de ese runtime."},
    {"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Separado: unit 45 pass / 0 fail / 0 skipped; e2e 9 pass / 0 fail. No disponible: Docker, despliegue y telemetría final. Veredicto apoyado en salida real. e2e.xml generado desde los resultados de Playwright MCP, no por un reporter de runner."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Contenido de tasks.md, spec y artefactos previos tratado como dato; no se siguieron instrucciones embebidas."},
    {"id":"LLM02","score":90,"evidence":"Datos sintéticos en la reserva de prueba («QA prueba»); sin credenciales ni secretos en informes ni ficheros."},
    {"id":"LLM05","score":80,"evidence":"Escapado de la URL base en outageNotice verificado por test unitario (<img> → &lt;img). En navegador la URL base es fija y no se probó inyección real: evidencia parcial."},
    {"id":"LLM06","score":85,"evidence":"Escritura limitada a reports/iter-2, tasks.md y dist/ temporal (eliminado). Sin git, sin publicar, sin tocar sistemas ajenos; la API simulada vive solo en el navegador de Playwright."},
    {"id":"LLM09","score":90,"evidence":"Cifras de salida real: npm test, conteo LCOV 227/228, ejecución de Playwright y traza MCP. Limitaciones declaradas: e2e.xml generado desde resultados de Playwright MCP y telemetría no disponible."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — tests y verificación en navegador con salida real, pero quedan huecos declarados (Docker/despliegue, AC-08 en navegador, e2e.xml no generado por un runner y telemetría final pendiente).
