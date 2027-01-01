<!-- Prueba de vista previa -->

# salas-web

Portal web para reservar salas de reuniones.

It shows the rooms of salas-api (`GET /rooms`), their occupancy for a chosen day (`GET /reservations?date=`) and lets a person book a room (`POST /reservations`). The browser calls the API directly: set `API_URL` when building (default `http://localhost:3000`).

```bash
npm test
API_URL=http://localhost:3000 npm run build && npm start
```
