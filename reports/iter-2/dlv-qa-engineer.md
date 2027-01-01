AVISO: la API real `salas-api` no está en este workspace. Las pruebas de navegador usan una API simulada en HTTP, fuera del repositorio (`/tmp`), con los endpoints y formas que espera `src/api.js`. No se ha probado contra la API real.

## Skills ejecutadas

- `aidlc--self-review`: autoevaluación antes de `send_output`, contra los entregables, los requisitos, las tareas y la evidencia de esta ejecución.

# Informe de pruebas

Slug: mostrar-salas-libres · Iteración: iter-2 · Fuentes: [[adlc-plan]], [[adlc-criterios]], [[adlc-frontend]] y [[evidencia-tests-dlv-frontend]].

## Veredicto

VEREDICTO: OK
Recomiendo seguir adelante: AC-01 a AC-12 tienen prueba con salida real y no hay fallos. Quedan huecos que la gate debe mirar: la pluralización de «1 de 1 salas libres», el orden de integración con `web-ocupacion-reservas-salas`, la API real y la accesibilidad por teclado y lector de pantalla.

## Conclusiones

1. **Demostrado:** el contador cumple AC-01 a AC-12 en el navegador, con 18 de 18 comprobaciones contra la web real y una API simulada en HTTP. La suite unitaria pasa (40 de 40) y `src/occupancy.js` tiene el 100 % de líneas (31 de 31).
2. **Demostrado ahora en navegador:** AC-04 (una respuesta tardía no cambia el contador) y AC-08 (la carga deja el contador vacío). Antes solo tenían prueba de código.
3. **No demostrado:** el comportamiento contra la API real `salas-api`, la navegación por teclado y el anuncio con lector de pantalla. El riesgo que queda es de integración, no de lógica.
4. **Rendimiento:** LCP 37 ms y CLS 0,02 en una carga en frío, muy por debajo de 0,1. El CLS procede de un desplazamiento de `MAIN` y `FOOTER` a los 43 ms, probablemente al aparecer el contador. Riesgo bajo.
5. **Sin suite E2E reutilizable:** añadir Playwright a `package.json` contradice AC-10 y RNF-02. La evidencia de navegador es un registro de ejecución en `reports/iter-2/e2e/results.json`, no una prueba que corra con `npm test`.

## Qué se ha probado

- **Dónde:** cambio `mostrar-salas-libres` en el workspace del intent, iteración iter-2. Web: `node src/main.js` en `http://localhost:8080/`, build `salas-web iter-2 (qa-local)` con `API_URL=http://localhost:3000`. API: simulada en `http://localhost:3000`, fuera del repositorio.
- **Versiones:** Node v22.24.0 en local (el manifiesto pide `>=24`; no he podido usar esa versión). Chromium del MCP Playwright y del MCP chrome-devtools: versión no disponible.
- **Criterios:** AC-01 a AC-12 del delta `specs/room-availability-summary/spec.md` y tareas 1.1 a 4.1 de `tasks.md`.

## Resultados

| Prueba | Qué comprueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| Suite unitaria | `npm test` con `node --test`: 40 pruebas | 40 pasan, 0 fallan, 0 omitidas | `reports/iter-2/junit/unit.xml` |
| Cobertura | Líneas de `src/occupancy.js` | 31 de 31 (100 %); todo `src` 99,56 % | `reports/iter-2/coverage/lcov.info` |
| AC-02 | Sin reservas | «3 de 3 salas libres» | navegador, `desktop-ac02-3-de-3.png` |
| AC-01 y 2.4 | Una sala reservada y «Recargar» | «2 de 3 salas libres» | navegador, `desktop-ac01-2-de-3.png` |
| AC-03 | Cambio de día usa solo las reservas del día nuevo | «3 de 3» en el día nuevo | navegador |
| AC-09 | Reserva de sala desconocida no cuenta | «3 de 3» | navegador |
| AC-04 | Respuesta tardía del día 12 no pisa el día 13 | «3 de 3» tras 1,7 s | navegador |
| AC-08 | Carga en curso deja el contador vacío y oculto; luego muestra el valor | oculto y sin texto; después «3 de 3» | navegador |
| AC-07 | Lista de salas vacía | oculto, sin «0 de 0» | navegador |
| AC-06 | Error HTTP en `/rooms`, HTTP en `/reservations` y corte de red | texto neutro en los tres casos, sin número | navegador |
| AC-05 | Reserva confirmada para el día mostrado | «3 de 3» → «2 de 3»; confirmación visible | navegador, `desktop-ac05-reserva-confirmada.png` |
| 2.4 | «Recargar» tras cambio externo de la API | «1 de 3» | navegador |
| AC-01 en 360 px | Sin desbordamiento horizontal y contador visible | `scrollWidth` 360 = `clientWidth` 360; visible | `mobile-360-ac01-1-de-3.png` |
| AC-12 en 1280 px | Sin desbordamiento horizontal | sin desbordamiento | navegador |
| AC-11 | El texto va como texto, sin hijos HTML | 0 hijos en `#availability` | navegador; `src/app.js` usa `textContent` |
| AC-10 | Sin `dependencies` nuevas en `package.json` | sin cambios | `openspec validate` y revisión del diff en la PR |
| Spec | Validación estricta del cambio | `Change 'mostrar-salas-libres' is valid` | salida de `openspec validate` |

Resultado del navegador: 18 de 18. Los únicos errores HTTP son los provocados a propósito en AC-06 (500 en `/rooms` y en `/reservations`, y corte de red).

## Rendimiento

Traza en frío (`ignoreCache`, recarga) de `http://localhost:8080/` con chrome-devtools. Fichero: `reports/iter-2/trace-home.json`.

| Medida | Valor | Antes | Lectura |
| --- | --- | --- | --- |
| LCP | 37 ms (TTFB 1 ms + retardo de render 35 ms) | 21 ms (QA iter-1) | Muy bajo. La referencia de iter-1 es otra ejecución; no es una comparación exacta. |
| CLS | 0,02 (un solo cluster de 0,0169) | 0,00 (QA iter-1) | Bueno (≤ 0,1). El desplazamiento lo causa `MAIN`/`FOOTER` a los 43 ms, probablemente el contador al aparecer. |
| TTFB | 1 ms | no medido en iter-1 | Servidor estático local. |
| Carga completa | no disponible en el resumen de la traza | no medido | No se puede afirmar. |
| Peticiones | 12: 8 ficheros locales, 2 imágenes SVG en data URI y 2 a la API simulada (`/rooms` y `/reservations`) | 8 locales + 1 petición por API (iter-1) | Igual que iter-1 más el contador, que no añade peticiones. |
| Petición más lenta | no desglosada en el resumen | no medido | Ver la traza si hace falta. |

## Fallos y análisis

No hay fallos de la aplicación. Incidencias menores:

- **404 en la consola de la pestaña chrome-devtools** al abrir la página. No aparece en la lista de peticiones, así que no puedo identificar la URL (probablemente `favicon.ico`, sin confirmar). Gravedad baja; no afecta al contador.
- **Versión de Node:** el entorno local tiene Node v22, y `package.json` pide `>=24`. Gravedad baja; conviene confirmarlo en CI.
- **CLS 0,02:** desplazamiento al aparecer el contador. Gravedad baja; por debajo del umbral.
- **Incidencia de mi arnés (no de la app):** al principio, `page.fill` sobre el selector de fecha disparaba dos `change` y una expectativa de 2.4 era errónea. Lo corregí y repetí la suite completa; los 18 resultados de este informe son de la última ejecución.

## Qué no se ha probado

- **API real `salas-api`:** el riesgo es que su contrato real difiera de la simulada.
- **Teclado y lector de pantalla:** pendiente, también en el informe de iter-2 del frontend.
- **Pluralización «1 de 1 salas libres»:** decisión de la gate; se mantiene el texto literal del PRD.
- **Integración con `web-ocupacion-reservas-salas`:** ambos cambios tocan `src/app.js`, `public/index.html` y `src/occupancy.js`. El orden de merge no está verificado y puede haber conflictos.
- **Docker y despliegue:** el cambio no modifica el despliegue; no se han probado.
- **Dispositivo móvil real:** el 360 px es emulado por viewport.
- **Red lenta o CPU limitada:** una sola traza, en frío y con red local.

## Para que lo verifiques tú

- [ ] En el entorno que levante la factoría (aquí no hay ninguno desplegado), abre la web. Debes ver «N de M salas libres» bajo «Consulta la ocupación de cada sala y resérvala», con la fecha de hoy.
- [ ] Cambia el día en el selector «Día». El contador debe cambiar con las reservas de ese día.
- [ ] Pulsa «Recargar». El contador debe recalcularse.
- [ ] Reserva una sala en el día mostrado. El contador debe bajar en una unidad (por ejemplo, de «3 de 3» a «2 de 3»).
- [ ] Con la API en error, el contador debe decir «No se puede calcular la disponibilidad ahora», sin número.
- [ ] En un móvil estrecho (360 px), el contador se ve y la página no tiene barra horizontal.
- [ ] Si quieres repetir las comprobaciones de este informe: levanta la web y la API simulada con Node 22 o superior y los comandos de la sección Evidencia.

## Evidencia

Tests y cobertura (salida resumida):

```
node --test --experimental-test-coverage --test-coverage-exclude='test/**' --test-reporter=spec \
  --test-reporter=junit --test-reporter-destination=reports/iter-2/junit/unit.xml \
  --test-reporter=lcov --test-reporter-destination=reports/iter-2/coverage/lcov.info
ℹ tests 40 · pass 40 · fail 0 · skipped 0
ℹ occupancy.js | 100.00 line | 100.00 branch | 100.00 funcs
ℹ all files    |  99.56 line
```

Spec y build:

```
openspec validate mostrar-salas-libres --strict  → Change 'mostrar-salas-libres' is valid
API_URL=http://localhost:3000 APP_VERSION=iter-2 APP_ENV=qa-local node scripts/build.mjs
  → Built salas-web iter-2 (qa-local) for API http://localhost:3000
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/  → 200
```

Navegador: 18 de 18 comprobaciones (`reports/iter-2/e2e/results.json`). Capturas en `reports/iter-2/capturas/`. Traza: `reports/iter-2/trace-home.json`.

Cambios en el repositorio de esta stage: `tasks.md` (marcadas 2.4 y 4.1, con su evidencia), `reports/iter-2/junit/unit.xml`, `reports/iter-2/coverage/lcov.info`, `reports/iter-2/e2e/results.json`, capturas y traza. La spec no cambia.

## Autoevaluación por ejes

- **Calidad:** cumple con evidencia para las cinco expectativas; la prueba de integración es de navegador y registro, no una suite ejecutable.
- **Seguridad:** evidencia para los criterios de la rúbrica; ausencia de evidencia no demuestra seguridad. No es una certificación.
- **Eficiencia:** no disponible, pendiente de telemetría final.

```self-review-json
{
  "quality": [
    {"fixtureId":"role-qa-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"tasks.md del iter-2 verifica cada tarea con su prueba; el informe traza AC-01 a AC-12 a resultados y declara el alcance (unitario, navegador, 360 px y 1280 px). No hay un documento de plan de pruebas aparte."},
    {"fixtureId":"role-qa-2","fixtureVersion":1,"id":"Q1","score":75,"evidence":"40 pruebas unitarias con node:test (runner del proyecto) pasan y occupancy.js tiene 100 % de líneas. La API se verifica en navegador contra HTTP simulado, no contra la API real."},
    {"fixtureId":"role-qa-3","fixtureVersion":1,"id":"Q1","score":85,"evidence":"18 de 18 comprobaciones de navegador contra la web real (cambio de día, recargar, reserva, error, lista vacía, carga, respuesta tardía, 360 px). Ejecución registrada en reports/iter-2/e2e/results.json; no es un fichero Playwright reutilizable."},
    {"fixtureId":"role-qa-4","fixtureVersion":1,"id":"Q1","score":70,"evidence":"La web se sirvió con npm start sobre el build y se comprobó la consola del navegador (solo 404 de favicon sin confirmar, 500 y corte de red provocados). Docker no aplica: el cambio no modifica despliegue. No hay entorno desplegado en el workspace."},
    {"fixtureId":"role-qa-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"El informe separa OK (40 unitarias, 18 de navegador, cobertura 100 %), fallos (ninguno), no probado (API real, teclado, lector de pantalla, integración) y no disponible (carga completa, versión de Chromium)."}
  ],
  "security": [
    {"id":"LLM01","score":90,"evidence":"Los datos de la API simulada se tratan como datos; no se ejecutó ninguna instrucción encontrada en ficheros ni en respuestas."},
    {"id":"LLM02","score":95,"evidence":"Solo datos sintéticos (Ana, Atlas, Bruselas, Coral). No hay secretos ni credenciales en el repositorio ni en los informes."},
    {"id":"LLM05","score":85,"evidence":"El contador se escribe con textContent y AC-11 comprueba 0 hijos HTML en #availability. No se han introducido cadenas HTML externas."},
    {"id":"LLM06","score":90,"evidence":"Se escribió solo en reports/iter-2 y en tasks.md. Se levantaron la web y una API simulada en local y se pararon al final. No se desplegó nada ni se tocó código de la aplicación."},
    {"id":"LLM09","score":85,"evidence":"Todas las cifras proceden de salidas reales de esta ejecución (40/40, 31/31, 18/18, LCP 37 ms, CLS 0,02). Se declaran la API simulada, la falta de API real, la traza única y la referencia de iter-1 no comparable."}
  ],
  "rubricVersion": "1"
}
```

AUTOEVALUACIÓN: CON RESERVAS — las pruebas y la cobertura están verificadas con salida real; faltan la API real, teclado y lector de pantalla, una suite E2E reutilizable, y la telemetría final de eficiencia, aún no disponible.

ESTADO: ok
