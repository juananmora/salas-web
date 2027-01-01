# Proposal: Portal web de ocupación y reservas de salas

Slug: web-ocupacion-reservas-salas

## Why

Las personas de la organización no tienen una forma sencilla de ver qué salas están libres en un día ni de reservar una. La API de reservas (salas-api, otro repositorio) ya existe; falta una web que la use desde el navegador y también desde el móvil. Origen: [[adlc-solicitud]].

## What Changes

- **RF-01** Mostrar las salas (nombre y aforo) obtenidas de `GET /rooms`; ninguna sala se escribe a mano en la web.
- **RF-02** Mostrar la ocupación del día elegido (`GET /reservations?date=YYYY-MM-DD`): por cada sala, las horas reservadas y quién reserva. Al cambiar de día se vuelve a consultar y se actualiza cada sala.
- **RF-03** Formulario de reserva (sala, fecha, hora de inicio, hora de fin, quién reserva) que envía `POST /reservations`. Tras reservar se confirma al usuario y se actualiza la ocupación.
- **RF-04** Ante un 409 se indica con claridad que la hora está ocupada y se conservan los datos del formulario.
- **RF-05** Validación previa en cliente (campos obligatorios, formato de fecha y horas, fin posterior al inicio) y traducción de los 400 y 404 de la API a mensajes en español comprensibles.
- **RF-06** Si no hay conexión con la API o responde con error, se muestra un mensaje comprensible en la propia pantalla, sin pantalla en blanco.
- **RF-07** Mostrar el texto «v1.0» en el pie de página, sin llamar a la API para ello.
- **RF-08** Mostrar el texto «2027» en el pie de página, sin llamar a la API para ello.
- **RNF-01** Usable en móvil: sin desplazamiento horizontal en pantallas estrechas, para consultar y reservar.
- **RNF-02** La URL base de la API es configurable (por defecto `http://localhost:3000`); la web se sirve en un puerto distinto de la API.
- **RNF-03** Seguridad de entrada y salida: todo dato recibido de la API se valida y todo lo que se pinta se escapa (CLAUDE.md del repositorio).
- **RNF-04** Sin login, sin base de datos y sin dependencias nuevas de runtime; HTML, CSS y módulos ES como hoy.
- **RNF-05** Cada comportamiento nuevo llega con tests unitarios (`npm test`) y cobertura de líneas de al menos el 80 % en el código nuevo.

**Fuera de alcance:** login, base de datos, cancelación de reservas (`DELETE /reservations/{id}` no lo usa la web) y cualquier cambio en salas-api.

**Ambigüedades a cerrar en la spec** (recogidas de [[adlc-solicitud]]): A1 mecanismo de configuración de la URL base y del puerto; A2 zona horaria (se asume la local, sin conversión); A3 refresco automático de la ocupación frente a solo al cambiar de día o tras reservar; A4 comportamiento si `GET /rooms` devuelve una lista vacía. Pendiente de decidir: si el navegador llama directamente a la API (CORS permitido por la API) o sigue pasando por el proxy `/api/*` que ya tiene `src/serve.js`.

## Capabilities

### New Capabilities

- `room-occupancy`: listado de salas y ocupación diaria por sala (RF-01, RF-02, RF-06 en la parte de consulta).
- `room-booking`: formulario de reserva, validación, tratamiento de 409, 400 y 404 y confirmación (RF-03, RF-04, RF-05).

### Modified Capabilities

- `list-page`: la página deja de ser solo un listado de nombres y pasa a mostrar nombre y aforo de cada sala con su ocupación. Sigue aplicándose el requisito de escapar el texto que llega de la API.

## Impact

- **Código:** `src/` (lógica de cliente y de configuración), `public/` (HTML, CSS responsive y `config.js`), `test/` (tests unitarios nuevos). `src/serve.js` solo cambia si se decide mantener el proxy.
- **APIs:** consume `GET /rooms`, `GET /reservations?date=` y `POST /reservations` de salas-api tal y como están en el contrato de la solicitud. No cambia la API.
- **Datos:** ninguno persistente en la web; las reservas viven en salas-api.
- **Dependencias:** ninguna nueva.
- **Usuarios:** personas que reservan salas desde escritorio y móvil, sin autenticación.
- **Despliegue:** sin cambios en `compose.yaml` ni en los scripts de despliegue salvo que la configuración de URL base lo requiera (A1).
