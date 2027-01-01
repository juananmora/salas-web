# Design

## Context

`src/api.js` (`createApi`, función `request`) no pone límite de tiempo y reduce todos los fallos a `ApiError` de tipo `network`, `http` o `invalid`. `src/list.js` (`loadErrorMessage`) escribe el error en la línea de estado (`role="status"`), junto a «Cargando…». `src/app.js` orquesta la carga de `GET /rooms` y `GET /reservations`. CLAUDE.md exige sin dependencias de runtime, tests con `node:test` y escapar lo pintado.

## Goals / Non-Goals

**Goals:**

- Aviso destacado (`role="alert"`) cuando la API no responde: red, timeout o 5xx.
- Límite de tiempo de 8 s en `request`.
- Retirar el aviso tras una carga correcta.

**Non-Goals:**

- Reintento automático.
- Cambios en salas-api o en el formulario más allá del aviso.
- Cambiar los mensajes de 4xx ni de datos inválidos.

## Decisions

- **Timeout en `request` con `AbortController` y `setTimeout`**: el `fetchImpl` sigue inyectable, así que los tests simulan la demora sin servidor. Se cancela con `AbortError` y se traduce a `ApiError('network')`, porque para la persona es «no responde».
- **Aviso como elemento aparte de la línea de estado**: no se reutiliza `role="status"`; así `role="alert"` anuncia el fallo sin mezclarlo con «Cargando…».
- **Texto del aviso**: el de `loadErrorMessage` para `network` (URL base y «Comprueba que está en marcha…»), con la URL escapada.
- **Timeout de 8 s**: valor propuesto en el PRD (A1); pendiente de confirmación en la gate.

## Risks / Trade-offs

- [Riesgo] El timeout de 8 s puede cortar respuestas lentas pero válidas → Mitigación: valor en una sola constante para ajustarlo. Responsable: persona que revisa la gate.
- [Riesgo] Solapamiento con `web-ocupacion-reservas-salas` (RF-06) en `src/list.js` y `src/app.js` → Mitigación: rebasar sobre ese cambio o acordar el orden. Responsable: dlv-orchestrator con la persona que aprueba la PR.

## Open Questions

- Texto exacto y posición definitivos del aviso (A2): se fijan en la implementación, sin cambiar los requisitos.
