# Spec Delta

## Purpose

Formulario para reservar una sala con validación en cliente, confirmación y tratamiento de los errores de la API.

## ADDED Requirements

### Requirement: RF-03 Reservar una sala con formulario

La web MUST ofrecer un formulario con sala, fecha, hora de inicio, hora de fin y quién reserva, y SHALL enviarlo a la API para crear la reserva. Tras una respuesta 201, la web MUST confirmar la reserva y MUST actualizar la ocupación del día.

#### Scenario: AC-11 Reserva correcta

- **WHEN** la persona envía un formulario válido y la API responde 201
- **THEN** la web muestra una confirmación con la sala y el horario, y la ocupación del día incluye la nueva reserva
- Validación: test/room-booking.test.js (`npm test`)

#### Scenario: AC-12 Cuerpo de la petición

- **WHEN** la persona envía un formulario válido
- **THEN** la petición `POST /reservations` lleva JSON con `roomId`, `date`, `startTime`, `endTime` y `reservedBy`
- Validación: test/room-booking.test.js (`npm test`)

### Requirement: RF-04 Avisar de hora ocupada

Ante una respuesta 409, la web MUST indicar claramente que la hora está ocupada y MUST conservar los datos del formulario sin vaciarlos.

#### Scenario: AC-13 Franja ya reservada

- **WHEN** la API responde 409 a una reserva
- **THEN** se muestra un mensaje que indica que la hora está ocupada en esa sala, y los campos sala, fecha, hora de inicio, hora de fin y quién reserva conservan sus valores
- Validación: test/room-booking.test.js (`npm test`)

### Requirement: RF-05 Validar el formulario y traducir errores de la API

La web MUST validar en cliente que los campos obligatorios están informados, que la fecha y las horas tienen formato válido y que la hora de fin es posterior a la de inicio. Si la validación falla, la web MUST NOT enviar la petición. Ante una respuesta 400 o 404, la web MUST mostrar un mensaje en español comprensible.

#### Scenario: AC-14 Datos inválidos en cliente

- **WHEN** falta un campo obligatorio o la hora de fin no es posterior a la de inicio
- **THEN** se muestra un mensaje en español junto al problema y no se hace ninguna petición `POST`
- Validación: test/room-booking.test.js (`npm test`)

#### Scenario: AC-15 La API rechaza los datos

- **WHEN** la API responde 400 a una reserva
- **THEN** se muestra un mensaje en español que indica que los datos no son válidos y el formulario conserva sus datos
- Validación: test/room-booking.test.js (`npm test`)

#### Scenario: AC-16 Sala inexistente

- **WHEN** la API responde 404 a una reserva
- **THEN** se muestra un mensaje en español que indica que la sala ya no existe y se sugiere recargar la lista, conservando los datos del formulario
- Validación: test/room-booking.test.js (`npm test`)

### Requirement: RNF-04 Sin login, sin base de datos y sin dependencias nuevas

El cambio MUST NOT añadir autenticación, persistencia propia ni dependencias de runtime. La web MUST seguir usando HTML, CSS y módulos ES.

#### Scenario: AC-17 Dependencias

- **WHEN** se revisa `package.json` al terminar el cambio
- **THEN** no existe un bloque `dependencies` nuevo ni ampliado respecto a la versión anterior
- Validación: revisión de package.json (`node -e "if (require('./package.json').dependencies) process.exit(1)"`)

### Requirement: RNF-05 Tests y cobertura del código nuevo

Cada comportamiento nuevo MUST llegar con tests unitarios ejecutados por `npm test`, y la cobertura de líneas del código nuevo MUST ser de al menos el 80 %.

#### Scenario: AC-18 Tests y cobertura

- **WHEN** se ejecuta `npm test` al terminar el cambio
- **THEN** todos los tests pasan y la cobertura de líneas del código nuevo es de al menos el 80 % según `reports/lcov.info`
- Validación: `npm test` y revisión de `reports/lcov.info`
