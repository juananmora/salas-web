# list-page Specification

## Purpose

Show what salas-api serves.

## Requirements

### Requirement: The page lists what the API answers

The web SHALL list each element of `GET /api/rooms`, with its text escaped.

#### Scenario: The API answers

- **WHEN** a person opens the page and the API answers
- **THEN** every element is shown with its name
