# Spec Delta

## Purpose

Aviso destacado en la web cuando la API de salas no responde o falla con 5xx, y su retirada al recuperarse.

## ADDED Requirements

### Requirement: RF-01 Aviso cuando la API no responde

La web SHALL mostrar en la pantalla un aviso destacado con la URL base de la API cuando `GET /rooms` o `GET /reservations?date=` fallen por error de red, por límite de tiempo o con respuesta 5xx. La web SHALL NOT mostrar este aviso cuando falla `POST /reservations`.

#### Scenario: AC-01 La API está caída por red

- **WHEN** una persona abre la página y `GET /rooms` falla por error de red
- **THEN** se muestra el aviso con la URL base de la API y la página no queda en blanco
- Validación: `npm test` (test/api.test.js: red; test/list.test.js: texto del aviso con la URL base)

#### Scenario: AC-02 La API responde 5xx

- **WHEN** `GET /reservations?date=` responde con un código 5xx
- **THEN** se muestra el aviso con la URL base de la API
- Validación: `npm test` (test/api.test.js: 5xx; test/list.test.js: aviso ante 5xx)

#### Scenario: AC-03 Un fallo de POST no muestra el aviso de no responde

- **WHEN** `POST /reservations` falla por red o 5xx
- **THEN** no se muestra el aviso de no responde y el formulario conserva su mensaje de error existente
- Validación: comprobación manual en el navegador (sin test automático): con la API simulada, un fallo de `POST /reservations` no muestra el aviso de no responde y el formulario conserva su mensaje de error

### Requirement: RF-02 Aviso como alerta y retirada al recuperarse

El aviso SHALL usar `role="alert"` y SHALL estar separado de la línea de estado (`role="status"`). SHALL retirarse cuando una carga posterior tenga éxito.

#### Scenario: AC-04 El aviso es una alerta separada de la línea de estado

- **WHEN** el aviso de no responde está visible
- **THEN** el elemento del aviso tiene `role="alert"` y la línea de estado mantiene su texto de carga o de resultado sin mezclarse con él
- Validación: `npm test` (test/list.test.js: atributo role del aviso y de la línea de estado)

#### Scenario: AC-05 Recuperación de la API

- **WHEN** una carga posterior de `GET /rooms` y `GET /reservations?date=` tiene éxito
- **THEN** el aviso desaparece y se muestran las salas y sus reservas
- Validación: comprobación manual en el navegador (sin test automático): tras una carga correcta de `GET /rooms` y `GET /reservations?date=`, el aviso desaparece

### Requirement: RF-03 Límite de tiempo en las peticiones

Cada petición a la API SHALL cancelarse si no recibe respuesta en 8 segundos. Una petición cancelada por este límite SHALL contar como «no responde».

#### Scenario: AC-06 Petición sin respuesta

- **WHEN** una petición a la API no recibe respuesta en 8 segundos
- **THEN** la petición se cancela, cuenta como no responde y se muestra el aviso
- Validación: `npm test` (test/api.test.js: tiempo de espera con fetch inyectado y temporizador simulado)

### Requirement: RF-04 Los 4xx no son no responde

La web SHALL NOT mostrar el aviso de no responde ante una respuesta 4xx. Mantiene el mensaje de error existente de `loadErrorMessage`.

#### Scenario: AC-07 Respuesta 4xx

- **WHEN** `GET /rooms` o `GET /reservations?date=` responde con un código 4xx
- **THEN** se muestra el mensaje de error existente y no el aviso de no responde
- Validación: `npm test` (test/api.test.js: 4xx; test/list.test.js: mensaje existente sin aviso)

### Requirement: RNF-01 Escapado de lo pintado

La URL base de la API y cualquier texto que venga de la API SHALL escaparse antes de pintarse en el aviso.

#### Scenario: AC-08 Texto con etiquetas HTML

- **WHEN** la URL base o un texto de la API contiene etiquetas HTML
- **THEN** el aviso muestra esos caracteres como texto y no interpreta el marcado
- Validación: `npm test` (test/list.test.js: escapeHtml aplicado al aviso)

### Requirement: RNF-02 Tests y cobertura

Cada comportamiento nuevo SHALL tener tests unitarios en `npm test`, con cobertura de líneas de al menos 80 % en el código nuevo.

#### Scenario: AC-09 Suite y cobertura

- **WHEN** se ejecuta `npm test`
- **THEN** la suite pasa y la cobertura de líneas del código nuevo es de al menos 80 %
- Validación: `npm test` y `reports/lcov.info` (líneas del código nuevo)

### Requirement: RNF-03 Sin dependencias ni reintento

El cambio SHALL NOT añadir dependencias de runtime ni reintentos automáticos.

#### Scenario: AC-10 Sin dependencias ni reintento nuevos

- **WHEN** se revisa el cambio
- **THEN** `package.json` no tiene dependencias nuevas de runtime y las peticiones no se reintentan automáticamente
- Validación: revisión de `package.json` (sin bloque `dependencies` nuevo) y de `src/api.js` (sin bucle de reintento)
