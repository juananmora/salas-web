# Spec Delta

## Purpose

Mostrar la versión de la web en el pie de página.

## ADDED Requirements

### Requirement: RF-07 Versión en el pie de página

La web MUST mostrar el texto «v1.0» en el pie de página, como elemento estático de la página, sin depender de la API.

#### Scenario: El pie muestra la versión

- **WHEN** una persona abre la página
- **THEN** el pie de página muestra el texto «v1.0» y la página no llama a la API para mostrarlo

### Requirement: RF-08 Año en el pie de página

La web MUST mostrar el texto «2027» en el pie de página, como elemento estático de la página, junto a la versión de RF-07 y sin depender de la API.

#### Scenario: El pie muestra el año

- **WHEN** una persona abre la página
- **THEN** el pie de página muestra el texto «2027» y la página no llama a la API para mostrarlo
