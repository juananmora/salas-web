# Spec Delta

## Purpose

Mostrar las salas con su aforo y su ocupación diaria, leídas de la API de reservas de salas.

## ADDED Requirements

### Requirement: RF-01 Listar salas desde la API

La web SHALL mostrar el nombre y el aforo de cada sala obtenidos de la API. Ninguna sala MUST escribirse a mano en el código de la web.

#### Scenario: AC-01 Listado de salas

- **WHEN** una persona abre la web y la API responde con una lista de salas
- **THEN** cada sala se muestra con su nombre y su aforo, en el orden en que los devuelve la API
- Validación: test/room-occupancy.test.js (`npm test`)

#### Scenario: AC-02 Lista de salas vacía

- **WHEN** la API responde con una lista de salas vacía
- **THEN** la web muestra un mensaje en español que indica que no hay salas y no muestra ninguna tarjeta de ocupación
- Validación: test/room-occupancy.test.js (`npm test`)

### Requirement: RF-02 Mostrar la ocupación del día por sala

La web SHALL consultar la ocupación del día elegido y mostrar, para cada sala, sus reservas con hora de inicio, hora de fin y quién reserva. Al cambiar el día, la web MUST volver a consultar y sustituir la ocupación de todas las salas.

#### Scenario: AC-03 Ocupación de un día

- **WHEN** una persona elige una fecha y la API responde con las reservas de ese día
- **THEN** cada sala muestra sus franjas como `HH:MM–HH:MM` con el nombre de quien reserva, y una sala sin reservas muestra que está libre todo el día
- Validación: test/room-occupancy.test.js (`npm test`)

#### Scenario: AC-04 Cambio de día

- **WHEN** la persona cambia la fecha
- **THEN** la web pide `GET /reservations?date=` con la nueva fecha y la ocupación mostrada pasa a ser la del nuevo día, sin reservas del día anterior; un control «Recargar» vuelve a consultar salas y ocupación del día elegido
- Validación: test/room-occupancy.test.js (`npm test`)

### Requirement: RF-06 Mostrar fallos de conexión con la API

La web MUST mostrar en la propia pantalla un mensaje comprensible en español cuando la API no responde o devuelve un error al cargar salas u ocupación. La página MUST seguir mostrando el formulario de reserva y no quedar en blanco.

#### Scenario: AC-05 La API no responde al cargar

- **WHEN** la página se carga y la API no responde
- **THEN** se muestra un mensaje que indica que no se puede conectar con la API, y el formulario de reserva sigue visible
- Validación: test/room-occupancy.test.js (`npm test`)

#### Scenario: AC-06 La API responde con error al consultar la ocupación

- **WHEN** la persona cambia de día y la API responde con un código de error
- **THEN** se muestra un mensaje comprensible en español en la pantalla y no se pinta una ocupación falsa ni vacía como si fuera real
- Validación: test/room-occupancy.test.js (`npm test`)

### Requirement: RNF-01 Uso en móvil sin desplazamiento horizontal

La web MUST permitir consultar la ocupación y reservar en una pantalla de 360 px de ancho sin desplazamiento horizontal.

#### Scenario: AC-07 Pantalla de móvil

- **WHEN** la web se abre con una pantalla de 360 px de ancho
- **THEN** el documento no tiene desplazamiento horizontal y el listado y el formulario se pueden usar
- Validación: test/style.test.js (`npm test`) y revisión visual con `npm run build && npm start` a 360 px

### Requirement: RNF-02 URL base de la API configurable

La web MUST tomar la URL base de la API de su configuración, con `http://localhost:3000` por defecto, y MUST servirse en un puerto distinto al de la API. El mecanismo de configuración queda pendiente (A1) y el modo de llamada queda pendiente (D1).

#### Scenario: AC-08 URL base cambiada

- **WHEN** la configuración define otra URL base y se carga la web
- **THEN** todas las peticiones a la API van a esa URL base
- Validación: test/room-occupancy.test.js (`npm test`)

### Requirement: RNF-03 Validar la entrada y escapar la salida

La web MUST validar los datos recibidos de la API antes de usarlos y MUST escapar todo texto que pinta, incluidos nombres de sala y nombres de quien reserva.

#### Scenario: AC-09 Texto con HTML procedente de la API

- **WHEN** la API devuelve un nombre de sala o de reservante que contiene HTML
- **THEN** ese texto se muestra como texto y no se interpreta como marcado
- Validación: test/list.test.js (`npm test`)

#### Scenario: AC-10 Dato de la API mal formado

- **WHEN** la API devuelve una sala sin nombre o con un aforo que no es un número válido
- **THEN** la web no pinta ese elemento y muestra que algunos datos no se han podido leer
- Validación: test/room-occupancy.test.js (`npm test`)
