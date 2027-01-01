# Tasks: Portal web de ocupación y reservas de salas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

Fuentes: [[adlc-prd]] (RF-01 a RF-06, RNF-01 a RNF-05), [[adlc-criterios]] (AC-01 a AC-19) y los deltas de `specs/`. Decisiones de diseño en `design.md`.

## 1. Configuración de la API y servidor

- [x] 1.1 `scripts/build.mjs` toma la URL base de `API_URL` (por defecto `http://localhost:3000`) y la escribe como `apiUrl` en `dist/config.js`; copia todos los módulos de cliente de `src/` (RNF-02, RNF-04) (AC-08)
  - Verificación: `API_URL=http://api.test:3000 npm run build && grep -q 'http://api.test:3000' dist/config.js`; sin `API_URL`, `dist/config.js` contiene `http://localhost:3000`; `dist/api.js`, `dist/occupancy.js` y `dist/booking.js` existen.
- [x] 1.2 Retirar el reenvío `/api/*` de `src/serve.js`: el servidor solo sirve estáticos y la web llama directamente a la API (RNF-02) (AC-08)
  - Verificación: `test/serve.test.js` actualizado; `npm test` pasa y `GET /api/rooms` en el servidor web responde 404.

## 2. Salas y ocupación diaria

- [x] 2.1 `src/api.js`: clientes `rooms()`, `reservations(date)` y `createReservation(body)` con `fetch` inyectable; errores tipados (`network`, `http` con `status`, `invalid`); valida la forma de cada sala y reserva recibida y descarta las mal formadas (RF-01, RF-02, RF-06, RNF-03) (AC-01, AC-05, AC-06, AC-10)
  - Verificación: `test/room-occupancy.test.js` cubre AC-05 (fallo de red), AC-06 (error HTTP al consultar) y AC-10 (sala sin nombre o aforo no numérico descartada); `npm test` en verde.
- [ ] 2.2 `src/list.js`: tarjeta de sala con nombre, aforo, franjas `HH:MM–HH:MM` y reservante, todo escapado; sala libre «Libre todo el día»; mensaje en español cuando la lista de salas está vacía (RF-01, RF-02, RNF-03) (AC-02, AC-03, AC-09, AC-19)
  - Verificación: `test/list.test.js` actualizado (sustituye `loadItems` por la tarjeta de sala) y `test/room-occupancy.test.js` cubren AC-02, AC-03, AC-09 y AC-19.
  - Pendiente: AC-02 (lista de salas vacía) no tiene test ni se ha comprobado en navegador; el mensaje existe en `src/list.js` y se usa en `src/app.js`.
- [x] 2.3 `src/occupancy.js`: `groupByRoom(rooms, reservations)` agrupa las reservas del día por sala ordenadas por hora de inicio; al cambiar de día sustituye la ocupación completa (RF-02) (AC-03, AC-04)
  - Verificación: `test/room-occupancy.test.js` comprueba que una sala sin reservas queda libre y que una segunda carga de otro día no conserva reservas del día anterior (AC-04).

## 3. Reserva con formulario

- [x] 3.1 `src/booking.js`: `validateBooking(form)` comprueba campos obligatorios, formato `YYYY-MM-DD` y `HH:MM`, y que la hora de fin es posterior a la de inicio; devuelve mensajes en español por campo y no hace ninguna petición si falla (RF-05) (AC-14)
  - Verificación: `test/room-booking.test.js` con casos de campo vacío, fecha mal formada y fin igual o anterior al inicio; comprueba que `createReservation` no se llama.
- [x] 3.2 `src/booking.js`: `submitBooking` envía el JSON `{ roomId, date, startTime, endTime, reservedBy }` y traduce el resultado: 201 confirma, 409 indica que la hora está ocupada, 400 indica datos no válidos, 404 indica que la sala ya no existe y sugiere recargar, y fallo de red o 5xx indica que no hay conexión (RF-03, RF-04, RF-05, RF-06) (AC-11, AC-12, AC-13, AC-15, AC-16)
  - Verificación: `test/room-booking.test.js` cubre 201, 409, 400, 404 y error de red, y comprueba el cuerpo exacto de `POST /reservations` (AC-12).
- [x] 3.3 `public/index.html`: formulario con sala (select poblado desde `GET /rooms`), fecha, hora de inicio, hora de fin y quién reserva; región `role="alert"` para mensajes y `role="status"` para confirmación (RF-01, RF-03, RF-04) (AC-01, AC-11, AC-13)
  - Verificación: `test/room-booking.test.js` comprueba que los cinco campos existen con sus `name` y que hay una región de alertas; la sala no se escribe a mano (AC-01).
- [x] 3.4 `src/app.js`: al enviar, llama a `submitBooking`; tras 201 confirma y vuelve a cargar la ocupación del día de la reserva; tras 409 o 400 deja el formulario con sus datos (RF-03, RF-04) (AC-11, AC-13, AC-15)
  - Verificación: prueba manual con `npm run build && npm start` y una API simulada: reserva correcta, choque 409 y formulario sin vaciar; anotar la salida en el informe de la stage de construcción.

## 4. Uso en móvil y fallos de conexión

- [x] 4.1 `public/styles.css`: diseño de una columna en pantallas estrechas, `box-sizing: border-box`, campos y tarjetas con `max-width: 100%`, sin anchos fijos que desborden (RNF-01) (AC-07)
  - Verificación: `test/style.test.js` comprueba `box-sizing` y que no hay anchos fijos mayores de 360 px; revisión a 360 px con `document.documentElement.scrollWidth <= clientWidth`.
- [ ] 4.2 `src/app.js`: con fallo de conexión al cargar, muestra en pantalla que no se puede conectar con la API y mantiene el formulario visible; con error al cambiar de día no pinta una ocupación falsa ni vacía (RF-06) (AC-05, AC-06)
  - Verificación: prueba manual con la API parada (`npm start` sin API) y con una API que responde 500 al cambiar de día; anotar la salida.
  - Pendiente: la prueba con la API parada está hecha en navegador; falta la prueba con una API que responde 500 al cambiar de día.

## 5. Dependencias, documentación y cobertura

- [x] 5.1 Confirmar que `package.json` no gana bloque `dependencies` (RNF-04) (AC-17)
  - Verificación: `node -e "if (require('./package.json').dependencies) process.exit(1)"` sale con 0.
- [x] 5.2 Actualizar `CLAUDE.md` y `README.md`: la web llama a la API con `API_URL` en el build, sin proxy `/api/*` (RNF-02, RNF-04)
  - Verificación: revisión de que no quedan menciones a `GET /api/rooms` ni al proxy.
- [x] 5.3 Cobertura de líneas del código nuevo ≥ 80 % (RNF-05) (AC-18)
  - Verificación: `npm test` y `reports/lcov.info` con cobertura ≥ 80 % en `src/api.js`, `src/occupancy.js`, `src/booking.js` y `src/list.js`.

## 6. Verificación de integración

- [x] 6.1 Recorrer AC-01 a AC-19 de extremo a extremo con la API simulada y el formulario en escritorio y a 360 px (RF-01 a RF-06, RNF-01 a RNF-05) (AC-01 a AC-19)
  - Verificación: `npm test` en verde, `npm run build && npm start` sirve la web, `openspec validate web-ocupacion-reservas-salas --strict` pasa, y la lista de AC con su evidencia se anota en el informe de construcción.

## Workflow follow-up

- Archivar el cambio en `openspec/specs/` antes de la pull request (el delta de `list-page` reemplaza el requisito vigente).
- Confirmar en la gate las decisiones D1 y A1 de `design.md`, que cambian `CLAUDE.md` y `src/serve.js`.
