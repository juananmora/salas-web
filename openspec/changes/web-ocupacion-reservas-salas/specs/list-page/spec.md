# Spec Delta

## MODIFIED Requirements

### Requirement: The page lists what the API answers

The web SHALL list each room that the API answers for `GET /rooms`, showing its name and its capacity, together with its occupancy for the chosen day. The text of every element SHALL be escaped before it is shown.

#### Scenario: The API answers

- **WHEN** a person opens the page and the API answers
- **THEN** every room is shown with its name and its capacity, and its occupancy of the day, with all text escaped
- Criterio de aceptación: AC-19
- Validación: test/list.test.js (`npm test`)
