# Proposal: Mostrar aviso cuando la API de salas no responde

Slug: mostrar-aviso-api-no-responde

## Why

La web ya tiene un mensaje para los fallos de la API (`loadErrorMessage` en `src/list.js`), pero se escribe en la línea de estado (`role="status"`), junto a «Cargando…», y no es un aviso destacado. Además, `src/api.js` no pone límite de tiempo a las peticiones: si la API se queda colgada, la página espera sin fin y nunca muestra nada. La persona que consulta o reserva no sabe si la API está caída o si la página está cargando. Origen: [[adlc-solicitud]] («Aviso cuando la API no responde»).

## What Changes

- **RF-01** Cuando `GET /rooms` o `GET /reservations?date=` fallan por error de red, por timeout o por respuesta 5xx, la web muestra un aviso destacado en la propia pantalla con el texto de no conexión y la URL base de la API.
- **RF-02** El aviso se entrega como alerta (`role="alert"`), separada de la línea de estado, y se retira cuando una carga posterior tiene éxito.
- **RF-03** Las peticiones tienen un límite de tiempo (propuesta: 8 s, a confirmar en la spec). Al superarlo, cuenta como «no responde».
- **RF-04** Una respuesta 4xx no cuenta como «no responde» (supuesto de la solicitud): mantiene su mensaje actual.
- **RNF-01** La URL base y cualquier texto que venga de la API se escapan antes de pintarlos (CLAUDE.md del repositorio).
- **RNF-02** Cada comportamiento nuevo llega con tests unitarios (`npm test`) que cubren red, timeout, 5xx, 4xx y recuperación; cobertura de líneas de al menos el 80 % en el código nuevo.
- **RNF-03** Sin dependencias nuevas de runtime y sin reintento automático.

**Fuera de alcance:** reintento automático, cambios en salas-api, cambios en el formulario de reserva más allá del aviso, y el resto de mensajes de `loadErrorMessage` para 4xx.

**Ambigüedades a cerrar en la spec:** A1 valor exacto del timeout (propuesta 8 s); A2 texto exacto del aviso y su posición en la página; A3 si el aviso también aparece al fallar `POST /reservations` (propuesta: no, ese caso ya tiene su propio mensaje de formulario).

**Consultas en Brain y fuentes (resultado literal):**
- `search_sources` con la consulta «errores»: sin resultados (`[]`).
- `search_space` con la consulta «GET /rooms/:id»: sin resultados (`[]`).
- El space no tiene repositorios cargados, así que no hay código ni artefactos de otros intents que citar.

**Relación con otros cambios:** `web-ocupacion-reservas-salas` (RF-06) ya cubre parte de este comportamiento en el mismo código. Este cambio es pequeño y va en su propia PR; debe rebasarse sobre ese cambio o acordar el orden.

## Capabilities

### New Capabilities

- `api-unavailable-notice`: aviso destacado cuando la API de salas no responde o falla con 5xx, y su recuperación.

### Modified Capabilities

Ninguna.

## Impact

- **Código:** `src/api.js` (límite de tiempo en `request`), `src/list.js` y `src/app.js` (aviso como alerta, retirada al recuperarse), `public/index.html` y `public/styles.css` (elemento del aviso responsive).
- **Tests:** `test/` con casos nuevos para red, timeout, 5xx, 4xx y recuperación.
- **APIs:** sin cambios en salas-api; solo cambia cómo la web la consume.
- **Datos:** ninguno.
- **Dependencias:** ninguna nueva.
- **Despliegue:** sin cambios.

```yaml
requirements:
  - id: RF-01
    title: Aviso cuando la API no responde
    category: functional
    priority: must-have
    description: Red, timeout o 5xx en GET /rooms o GET /reservations muestran un aviso destacado en la pantalla.
    acceptance_criteria:
      - Con la API caída se muestra el aviso con la URL base
      - Con 5xx se muestra el aviso
  - id: RF-02
    title: Aviso como alerta y retirada al recuperarse
    category: functional
    priority: must-have
    description: El aviso es role alert y desaparece cuando una carga posterior tiene éxito.
    acceptance_criteria:
      - El aviso usa role alert
      - Tras una carga correcta el aviso desaparece
  - id: RF-03
    title: Límite de tiempo en las peticiones
    category: functional
    priority: must-have
    description: Una petición que supera el límite cuenta como no responde.
    acceptance_criteria:
      - Una petición sin respuesta se cancela al superar el límite y muestra el aviso
  - id: RF-04
    title: Los 4xx no son no responde
    category: functional
    priority: should-have
    description: Una respuesta 4xx conserva su mensaje actual y no muestra el aviso de no responde.
    acceptance_criteria:
      - Un 4xx no muestra el aviso de no responde
  - id: RNF-01
    title: Escapado de lo pintado
    category: constraint
    priority: must-have
    description: La URL base y los textos de la API se escapan antes de pintarlos.
    acceptance_criteria:
      - Un nombre con etiquetas HTML no se interpreta en el aviso
  - id: RNF-02
    title: Tests y cobertura
    category: non-functional
    priority: must-have
    description: Cada comportamiento nuevo tiene tests unitarios y cobertura de al menos 80 % en el código nuevo.
    acceptance_criteria:
      - npm test pasa
      - Cobertura de líneas del código nuevo de al menos 80 %
  - id: RNF-03
    title: Sin dependencias ni reintento
    category: constraint
    priority: must-have
    description: Sin dependencias nuevas de runtime y sin reintento automático.
    acceptance_criteria:
      - package.json no añade dependencias de runtime
```
