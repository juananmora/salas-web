## Skills ejecutadas

- `aidlc--self-review`: autoevaluación al final de la stage, contra los entregables, los tests y la evidencia de esta ejecución, antes de `send_output`.

# Frontend: contador de salas libres en la cabecera

Slug: mostrar-salas-libres
Iteración: iter-2

Consume [[adlc-plan]] (tareas 1.1 a 4.1 de `tasks.md`) y [[adlc-criterios]] (AC-01 a AC-12), con el spec delta `openspec/changes/mostrar-salas-libres/specs/room-availability-summary/spec.md`. Brain (`get_related_intents`, `search_space`): el space de este intent no tiene repositorios cargados ni intents relacionados, así que no hay nada que citar de ahí. Los artefactos `adlc-plan` y `adlc-criterios` no devolvieron contenido al consultarlos; el alcance se tomó de `tasks.md` y del spec delta del repositorio, que coinciden con el PRD de la propuesta.

## Cambios

- `src/occupancy.js`: `freeRoomsText(rooms, reservations)` devuelve «N de M salas libres» (N = salas sin ninguna reserva ese día, M = salas de la lista). Una reserva de sala desconocida no cuenta. Lista vacía → `''`. Añade la constante `availabilityUnavailableMessage` («No se puede calcular la disponibilidad ahora»).
- `public/index.html`: `<p id="availability" class="availability" hidden></p>` dentro de `<header>`, bajo la descripción, sin `role` propio.
- `src/app.js`: `showDay` oculta y vacía el contador al empezar la carga; tras una respuesta vigente lo escribe con `freeRoomsText`; ante error escribe el texto neutro. El escritor `showAvailability` usa `textContent`. Las respuestas antiguas se descartan antes de tocarlo, con el mismo `requestGate` de siempre.
- `public/styles.css`: una regla `.availability` (negrita, color `--text`).
- `test/room-availability.test.js` (nuevo): 6 tests de AC-01, AC-02, AC-06, AC-07, AC-09 y AC-11 (posición en `<header>` y ausencia de `innerHTML` en el contador).
- `openspec/changes/mostrar-salas-libres/tasks.md`: marcadas `[x]` 1.1, 1.2, 2.1, 2.2, 2.3, 3.1 y 3.2. Quedan abiertas 2.4 y 4.1 (ver Pendiente).

No he cambiado la spec: el comportamiento implementado es el del delta. `src/api.js`, `src/booking.js` y `package.json` no tienen cambios (`git diff --stat` vacío).

## Verificación (salida real)

`npm test` (Node v22.24.0 local; el `engines` pide `>=24`, no comprobado con 24):

```
ℹ tests 40
ℹ pass 40
ℹ fail 0
ℹ occupancy.js | 100.00 | 100.00 | 100.00
ℹ all files    |  99.56 |  96.46 | 100.00
```

`node --test test/room-availability.test.js`: 6 de 6 pasan (AC-01, AC-02, AC-09, AC-07, AC-06, AC-11).

`openspec validate mostrar-salas-libres --strict` → «Change 'mostrar-salas-libres' is valid».

Navegador (`npm run build` con `API_URL=http://localhost:3000`, web en :8080, API simulada `reports/iter-1/e2e/mock-api.mjs` en :3000, datos sintéticos):

- Día 2027-01-01 sin reservas: «2 de 2 salas libres».
- Día 2027-03-10 con una reserva: «1 de 2 salas libres» (AC-01, AC-03).
- Lista de salas vacía (`mode=empty`): contador oculto (`hidden: true`, sin alto), sin «0 de 0».
- `GET /rooms` con 500 (`mode=rooms500`): «No se puede calcular la disponibilidad ahora», sin número.
- Reserva confirmada en 2027-03-11 (10:00–11:00): «2 de 2» → «1 de 2 salas libres» (AC-05).
- 360 px: `scrollWidth` 360 = ancho de ventana. 1280 px: `scrollWidth` 1280.
- Consola: solo el 404 de `favicon.ico`.
- Captura: `reports/iter-2/capturas/mobile-360-contador-salas-libres.png`.

Servidores detenidos y `dist/` eliminado al terminar.

## Pendiente o no comprobado

- **2.4 «Recargar»**: el botón pasa por `showDay` igual que el cambio de día (comprobado), pero no lo he pulsado en navegador. Sin marcar.
- **4.1 integración completa**: AC-04 (respuesta tardía) y AC-08 (carga vacía) están cubiertos por el código (`requestGate` y `showAvailability('')`), sin prueba de navegador. Sin marcar.
- **Escritorio y lector de pantalla**: no he recorrido el teclado ni un lector de pantalla con el contador.
- **Pluralización** «1 de 1 salas libres»: se mantiene el texto literal del PRD; decisión pendiente en la gate.
- **Orden de integración** con `web-ocupacion-reservas-salas`: ambos tocan `src/app.js`, `public/index.html` y `src/occupancy.js`.
- **Nota de proceso**: en la primera pasada apliqué los cambios de `index.html`, `app.js` y `styles.css` con un script de Python en lugar de las herramientas de edición. El diff es el esperado y está verificado, pero lo declaro.

## Autoevaluación

```self-review-json
{"quality":[{"fixtureId":"role-frontend-1","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Contador visible con el estado correcto por día (2 de 2, 1 de 2), oculto con lista vacía, texto neutro con error HTTP y actualizado tras reserva confirmada, comprobado en navegador. Falta la prueba explícita del botón «Recargar»."},{"fixtureId":"role-frontend-2","fixtureVersion":1,"id":"Q1","score":75,"evidence":"Carga limpia (showAvailability('') antes del await), error y vacío comprobados en navegador; respuestas antiguas descartadas por requestGate antes de tocar el contador, pero sin prueba de carrera en navegador."},{"fixtureId":"role-frontend-3","fixtureVersion":1,"id":"Q1","score":60,"evidence":"El contador no tiene role propio (como pide la tarea 2.1) y se oculta con hidden; no he verificado con teclado ni con lector de pantalla. Queda como brecha."},{"fixtureId":"role-frontend-4","fixtureVersion":1,"id":"Q1","score":85,"evidence":"Sin dependencias nuevas; lógica pura en src/occupancy.js y cableado DOM en app.js siguiendo el patrón existente. Escritura con textContent según RNF-02."},{"fixtureId":"role-frontend-5","fixtureVersion":1,"id":"Q1","score":80,"evidence":"Sin desbordamiento en 360 px (scrollWidth 360) ni en 1280 px (scrollWidth 1280); test/style.test.js pasa (40/40). Falta revisión visual de escritorio completo."}],"rubricVersion":"1","security":[{"id":"LLM01","score":90,"evidence":"Ninguna instrucción de ficheros ni de la API se ha seguido fuera del alcance; la spec del repositorio manda."},{"id":"LLM02","score":90,"evidence":"Sin secretos en el cambio. Datos sintéticos del mock; dist/ eliminado; servidores parados."},{"id":"LLM05","score":90,"evidence":"El contador usa textContent (AC-11 con test); el texto de la API no llega a innerHTML en este cambio."},{"id":"LLM06","score":85,"evidence":"Solo se tocaron los ficheros del alcance (occupancy.js, app.js, index.html, styles.css, test nuevo, tasks.md). No se ha desplegado ni publicado nada."},{"id":"LLM09","score":85,"evidence":"Resultados reales de npm test, openspec validate y navegador. Node local v22, no 24. Sin evidencia del botón Recargar ni de lector de pantalla, declarado arriba."}]}
```

AUTOEVALUACIÓN: CON RESERVAS — el contador funciona y está probado (40/40 tests, `openspec` válido y comprobaciones en navegador a 360 y 1280 px); quedan sin verificar el botón «Recargar», el recorrido de teclado y lector de pantalla, la prueba de respuesta tardía en navegador, y la telemetría final de eficiencia, que no está disponible antes de send_output.

ESTADO: ok
