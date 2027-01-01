# room-availability-summary Specification

## Purpose

Mostrar en la cabecera de la web de reservas cuántas salas están libres en la fecha elegida, calculado con los datos que ya lee la web de la API de salas.

## Requirements

### Requirement: RF-01 Contador de salas libres en la cabecera

La web MUST mostrar en la cabecera el texto «N de M salas libres» para la fecha elegida, donde M es el número de salas válidas de `GET /rooms` y N el número de salas sin ninguna reserva ese día en `GET /reservations?date=`.

#### Scenario: AC-01 Una sala reservada ese día

- **WHEN** la API devuelve 3 salas y una reserva válida ese día en una de ellas
- **THEN** el contador muestra «2 de 3 salas libres»
- Validación: test/room-availability.test.js (`npm test`)

#### Scenario: AC-02 Todas las salas libres

- **WHEN** la API devuelve 3 salas y ninguna reserva ese día
- **THEN** el contador muestra «3 de 3 salas libres»
- Validación: test/room-availability.test.js (`npm test`)

### Requirement: RF-02 Contador recalculado con la ocupación

El contador MUST recalcularse cuando la persona cambia el día, pulsa «Recargar» o se confirma una reserva. Una respuesta de una petición anterior SHALL NOT cambiar el contador.

#### Scenario: AC-03 Cambio de día

- **WHEN** la persona cambia la fecha y la API responde con las reservas de ese día
- **THEN** el contador usa solo las reservas de la nueva fecha
- Validación: comprobación manual en navegador con API simulada (`npm run build && npm start`); no cubierta por `npm test`

#### Scenario: AC-04 Respuesta tardía de una petición anterior

- **WHEN** la respuesta de una petición de un día anterior llega después de la petición vigente
- **THEN** el contador no cambia y conserva el valor de la petición vigente
- Validación: comprobación manual en navegador con API simulada (`npm run build && npm start`); no cubierta por `npm test`

#### Scenario: AC-05 Reserva confirmada

- **WHEN** la persona confirma una reserva para el día mostrado
- **THEN** el contador se recalcula con las reservas que devuelve la API tras la confirmación
- Validación: comprobación manual en navegador (`npm run build && npm start`) con API simulada; no cubierta por `npm test`

### Requirement: RF-03 Contador sin datos falsos ante error o lista vacía

Si `GET /rooms` o `GET /reservations` fallan, el contador MUST mostrar el texto neutro «No se puede calcular la disponibilidad ahora» sin ningún número. Mientras se carga una nueva fecha, el contador MUST quedar limpio. Si `GET /rooms` responde una lista sin salas válidas, el contador SHALL quedar oculto y MUST NOT mostrar «0 de 0».

#### Scenario: AC-06 Error de red o HTTP

- **WHEN** la petición a `GET /rooms` o a `GET /reservations` falla por red o responde con un código de error
- **THEN** el contador muestra «No se puede calcular la disponibilidad ahora» y ningún número
- Validación: test/room-availability.test.js (`npm test`)

#### Scenario: AC-07 Lista de salas vacía

- **WHEN** la API responde con una lista de salas vacía
- **THEN** el contador queda oculto y no aparece «0 de 0»
- Validación: test/room-availability.test.js (`npm test`)

#### Scenario: AC-08 Carga en curso

- **WHEN** la persona cambia de fecha y la respuesta aún no ha llegado
- **THEN** el contador queda sin texto hasta que llega la respuesta
- Validación: comprobación manual en navegador con API simulada (`npm run build && npm start`); no cubierta por `npm test`

### Requirement: RNF-01 Cálculo puro sobre datos validados

El conteo SHALL hacerse con una función pura en `src/occupancy.js`, sobre salas y reservas ya validadas por `src/api.js`. Una reserva cuya sala no existe en la lista de salas MUST NOT reducir el número de salas libres.

#### Scenario: AC-09 Reserva de una sala desconocida

- **WHEN** una reserva del día cita un `roomId` que no aparece en `GET /rooms`
- **THEN** el número de salas libres no cambia por esa reserva
- Validación: test/room-availability.test.js (`npm test`)

### Requirement: RNF-02 Sin cambios en la API ni dependencias nuevas

El cambio MUST NOT añadir dependencias a `package.json`, endpoints ni cambios en la API. El texto del contador MUST escribirse con `textContent`, nunca como HTML.

#### Scenario: AC-10 Sin dependencias nuevas

- **WHEN** se revisa `package.json` tras el cambio
- **THEN** no hay ningún bloque `dependencies` nuevo
- Validación: revisión del diff de `package.json` en la PR

#### Scenario: AC-11 Texto escrito como texto

- **WHEN** la web pinta el contador
- **THEN** el texto se asigna con `textContent`
- Validación: revisión del diff de `src/app.js` en la PR

### Requirement: RNF-03 Tests y cobertura del código nuevo

Cada comportamiento nuevo MUST llegar con tests unitarios ejecutados por `npm test`, con cobertura de líneas de al menos el 80 % en el código nuevo.

#### Scenario: AC-12 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** la suite pasa y la cobertura de líneas del código nuevo es al menos del 80 %
- Validación: `npm test` y `reports/lcov.info`
