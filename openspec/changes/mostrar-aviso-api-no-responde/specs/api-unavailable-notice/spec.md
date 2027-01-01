# api-unavailable-notice Specification

## ADDED Requirements

### Requirement: REQ-01 Mostrar aviso cuando la API no responde

La web SHALL mostrar un aviso destacado (`role="alert"`) con la URL base de la API cuando `GET /rooms` o `GET /reservations` fallen por red, por timeout o con respuesta 5xx.

#### Scenario: La API está caída

- **WHEN** una persona abre la página y la API no responde por red
- **THEN** se muestra el aviso de no conexión con la URL base y la página no queda en blanco

#### Scenario: La API responde 5xx

- **WHEN** la API responde con un código 5xx
- **THEN** se muestra el aviso de no responde

### Requirement: REQ-02 Límite de tiempo y recuperación

La web SHALL cancelar una petición que supere el límite de tiempo y SHALL retirar el aviso cuando una carga posterior tenga éxito.

#### Scenario: Timeout

- **WHEN** una petición no recibe respuesta en el límite de tiempo
- **THEN** cuenta como no responde y se muestra el aviso

#### Scenario: Recuperación

- **WHEN** la API vuelve a responder en una carga posterior
- **THEN** el aviso desaparece y se muestran las salas

### Requirement: REQ-03 Los 4xx no son no responde

La web SHALL NOT mostrar el aviso de no responde ante una respuesta 4xx; mantiene su mensaje actual.

#### Scenario: Respuesta 4xx

- **WHEN** la API responde con un código 4xx
- **THEN** se muestra el mensaje de error existente y no el aviso de no responde
