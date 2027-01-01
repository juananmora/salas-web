# Design: Portal web de ocupación y reservas de salas

Slug: web-ocupacion-reservas-salas
Iteración: iter-1

Decisiones de [[adlc-prd]] (A1 a A4 y D1) y de [[adlc-criterios]], con el valor que propone esta stage. Quedan pendientes de confirmación en la gate.

## Decisiones

- **D1: llamada directa a la API.** El navegador llama a la API con `fetch` usando la URL base configurada. El contrato de [[adlc-solicitud]] incluye CORS desde cualquier origen, y así la web no necesita reenviar rutas. Se retira el reenvío `/api/*` de `src/serve.js`. Alternativa descartada: mantener el proxy con reescritura de `/api` a `/`, que conserva un solo origen pero añade una capa sin necesidad. Consecuencia: `CLAUDE.md` y `README.md` dejan de decir que la web lee `GET /api/rooms` a través de su servidor.
- **A1: URL base en el build.** `API_URL` (por defecto `http://localhost:3000`) se escribe como `apiUrl` en `dist/config.js`, igual que `APP_VERSION` y `APP_ENV`. Cambiar la URL exige rebuild. La web ya se sirve en `PORT` (8080 por defecto), distinto de la API. Alternativa descartada: leer la URL en tiempo de ejecución desde `serve.js`, que obliga a inyectar configuración en la página.
- **A2: zona horaria.** Las horas se tratan como texto `HH:MM` tal cual, sin conversión.
- **A3: refresco.** La ocupación se consulta al cargar, al cambiar de día y tras una reserva confirmada. No hay refresco automático.
- **A4: lista vacía.** Si `GET /rooms` devuelve `[]`, se muestra un mensaje en español y ninguna tarjeta.

## Módulos (cliente, sin dependencias)

- `src/api.js`: clientes de `GET /rooms`, `GET /reservations?date=` y `POST /reservations` con `fetch` inyectable. Errores tipados: `network`, `http` (con `status`) e `invalid`. Valida la forma de cada sala y reserva recibida.
- `src/occupancy.js`: `groupByRoom(rooms, reservations)`, función pura que agrupa las reservas del día por sala.
- `src/booking.js`: `validateBooking`, `submitBooking` y el mapa de respuestas (201, 409, 400, 404, red).
- `src/list.js`: tarjetas de sala con el texto escapado y mensaje de lista vacía.
- `src/app.js`: conecta el DOM con los módulos anteriores.
- `src/serve.js`: solo sirve estáticos. `src/main.js` no cambia.

## Riesgos

- Si la API no tiene CORS habilitado en el entorno de despliegue, la web no podrá llamarla (D1). La API lo declara en el contrato, pero conviene comprobarlo en la verificación de integración.
- `scripts/build.mjs` copia módulos de `src/` de forma explícita; debe copiar los nuevos (tarea 1.1).
